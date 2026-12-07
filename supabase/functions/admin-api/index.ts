// 관리자 페이지(siyeon-admin) 전용 API (Edge Function)
// 1) 허용 주소(ADMIN_ORIGINS)에서 온 요청인지
// 2) Supabase Auth로 로그인한 사람인지, 메일 확인을 마쳤는지
// 3) 그 메일이 admin.admins 명단에 있는지
// 를 모두 확인한 뒤에만 신청 정보를 돌려줍니다.
//
// 필요한 비밀 값: ADMIN_ORIGINS (관리자 페이지 주소, 쉼표로 구분. 예: http://localhost:5174,https://admin.shiyeon.co.kr)
//   그 밖의 키(PHONE_ENC_KEY, PHONE_HASH_KEY)는 사전 신청 함수와 같은 값을 씁니다.
//
// 요청: POST { action: 'stats' }
//       POST { action: 'list', status?: 'confirmed'|'pending'|'all', gender?: 'female'|'male', email?: string, page?: number }
//       POST { action: 'delete', id: string }
import { decrypt, hmac, supabase } from '../_shared/preregister.ts'

const adminOrigins = (Deno.env.get('ADMIN_ORIGINS') ?? '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

const PAGE_SIZE = 50
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function cors(origin: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
    Vary: 'Origin',
  }
  if (origin && adminOrigins.includes(origin)) headers['Access-Control-Allow-Origin'] = origin
  return headers
}

function json(body: unknown, status: number, origin: string | null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors(origin), 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })
}

/** 앞 두 글자만 남기고 가림: abcdef@gmail.com → ab****@gmail.com */
function maskEmail(email: string) {
  const [local, domain] = email.split('@')
  if (!domain) return '***'
  return `${local.slice(0, 2)}${'*'.repeat(Math.max(local.length - 2, 2))}@${domain}`
}

/** 로그인한 관리자 메일. 관리자가 아니면 null */
async function adminEmail(req: Request): Promise<string | null> {
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '')
  if (!token) return null
  const { data, error } = await supabase.auth.getUser(token)
  const user = data?.user
  if (error || !user?.email || !user.email_confirmed_at) return null
  const { data: ok, error: rpcError } = await supabase.rpc('admin_is_admin', { p_email: user.email })
  if (rpcError) console.error('admin check failed', rpcError.code)
  return ok === true ? user.email.toLowerCase() : null
}

Deno.serve(async (req) => {
  const origin = req.headers.get('Origin')
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(origin) })
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405, origin)
  if (!origin || !adminOrigins.includes(origin)) return json({ error: 'origin_not_allowed' }, 403, origin)

  const admin = await adminEmail(req)
  if (!admin) return json({ error: 'not_admin' }, 403, origin)

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return json({ error: 'invalid_body' }, 400, origin)
  }

  if (body.action === 'stats') {
    const { data, error } = await supabase.rpc('admin_stats')
    if (error) {
      console.error('stats failed', error.code)
      return json({ error: 'stats_failed' }, 500, origin)
    }
    return json(data, 200, origin)
  }

  if (body.action === 'list') {
    const page = Math.max(0, Math.floor(Number(body.page) || 0))
    let query = supabase
      .from('preregistrations')
      .select('id, gender, age_group, region_code, test_type, marketing_agreed_at, confirmed_at, created_at, email_enc', { count: 'exact' })
      .is('canceled_at', null)
      .order('created_at', { ascending: false })
      .range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1)

    if (body.status === 'confirmed') query = query.not('confirmed_at', 'is', null)
    if (body.status === 'pending') query = query.is('confirmed_at', null)
    if (body.gender === 'female' || body.gender === 'male') query = query.eq('gender', body.gender)
    // 메일 검색: 원문을 저장하지 않으므로 전체 주소가 정확히 같을 때만 찾음
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    if (email) query = query.eq('email_hash', await hmac(email))

    const { data, error, count } = await query
    if (error) {
      console.error('list failed', error.code)
      return json({ error: 'list_failed' }, 500, origin)
    }
    const rows = await Promise.all(
      (data ?? []).map(async ({ email_enc, ...row }) => {
        let masked = '***'
        try {
          masked = maskEmail(await decrypt(email_enc))
        } catch {
          // 키가 바뀌었거나 값이 깨진 경우: 목록은 그대로 보여 줌
        }
        return { ...row, email: masked }
      }),
    )
    return json({ rows, total: count ?? 0, page, pageSize: PAGE_SIZE }, 200, origin)
  }

  if (body.action === 'delete') {
    const id = String(body.id ?? '')
    if (!UUID.test(id)) return json({ error: 'invalid_id' }, 400, origin)
    const { data, error } = await supabase.from('preregistrations').delete().eq('id', id).select('id')
    if (error) {
      console.error('delete failed', error.code)
      return json({ error: 'delete_failed' }, 500, origin)
    }
    if (!data || data.length === 0) return json({ error: 'not_found' }, 404, origin)
    const { error: logError } = await supabase.rpc('admin_write_log', { p_admin_email: admin, p_action: 'delete', p_target_id: id })
    if (logError) console.error('audit log failed', logError.code)
    return json({ ok: true }, 200, origin)
  }

  return json({ error: 'unknown_action' }, 400, origin)
})
