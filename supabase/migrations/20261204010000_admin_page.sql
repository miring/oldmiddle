-- 관리자 페이지(siyeon-admin)용 권한과 함수
-- 관리자 페이지는 Edge Function admin-api를 거쳐서만 데이터를 봅니다.
-- admin-api가 로그인한 사람이 admin.admins 명단에 있는지 확인한 뒤, 아래 함수를 service_role로 부릅니다.
-- 그래서 아래 함수들은 anon·authenticated에게 열지 않습니다.
--
-- 관리자 추가 (SQL Editor):
--   insert into admin.admins (email) values ('관리자메일@example.com');

-- 관리자 명단 (Supabase Auth에 같은 메일로 만든 계정만 들어올 수 있음)
create table admin.admins (
  email text primary key check (email = lower(email)),
  created_at timestamptz not null default now()
);
revoke all on table admin.admins from public, anon, authenticated;

-- 누가 언제 어떤 신청을 지웠는지 남기는 기록 (메일 주소는 남기지 않음)
create table admin.audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  admin_email text not null,
  action text not null,
  target_id uuid
);
revoke all on table admin.audit_log from public, anon, authenticated;

create or replace function public.admin_is_admin(p_email text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from admin.admins where email = lower(p_email));
$$;

-- 통계를 한 번에 (요약 숫자 + 기존 집계 보기 3개)
create or replace function public.admin_stats()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'totals', (
      select jsonb_build_object(
        'confirmed', count(*) filter (where confirmed_at is not null),
        'pending', count(*) filter (where confirmed_at is null),
        'female', count(*) filter (where confirmed_at is not null and gender = 'female'),
        'male', count(*) filter (where confirmed_at is not null and gender = 'male'),
        'marketing', count(*) filter (where confirmed_at is not null and marketing_agreed_at is not null)
      )
      from public.preregistrations
      where canceled_at is null
    ),
    'daily', (select coalesce(jsonb_agg(to_jsonb(d) order by d.day), '[]'::jsonb) from admin.daily_stats d),
    'region', (select coalesce(jsonb_agg(to_jsonb(r) order by r.total desc), '[]'::jsonb) from admin.region_stats r),
    'gender_age', (select coalesce(jsonb_agg(to_jsonb(g)), '[]'::jsonb) from admin.gender_age_stats g)
  );
$$;

create or replace function public.admin_write_log(p_admin_email text, p_action text, p_target_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into admin.audit_log (admin_email, action, target_id) values (lower(p_admin_email), p_action, p_target_id);
$$;

revoke all on function public.admin_is_admin(text) from public, anon, authenticated;
revoke all on function public.admin_stats() from public, anon, authenticated;
revoke all on function public.admin_write_log(text, text, uuid) from public, anon, authenticated;
grant execute on function public.admin_is_admin(text) to service_role;
grant execute on function public.admin_stats() to service_role;
grant execute on function public.admin_write_log(text, text, uuid) to service_role;
