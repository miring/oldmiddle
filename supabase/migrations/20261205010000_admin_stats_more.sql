-- 관리자 페이지 통계에 두 가지를 더합니다 (메일 확인을 마친 신청만)
--   test_type: 테스트 결과 유형(A~D)별 인원. 테스트 없이 신청한 사람은 null
--   hourly:    신청한 시간대(한국 시간 0~23시)별 인원 — 광고·안내 메일 보낼 때를 정하는 데 씀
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
    'gender_age', (select coalesce(jsonb_agg(to_jsonb(g)), '[]'::jsonb) from admin.gender_age_stats g),
    'test_type', (
      select coalesce(jsonb_agg(jsonb_build_object('test_type', t.test_type, 'female', t.female, 'male', t.male)), '[]'::jsonb)
      from (
        select test_type,
               count(*) filter (where gender = 'female') as female,
               count(*) filter (where gender = 'male') as male
        from public.preregistrations
        where canceled_at is null and confirmed_at is not null
        group by test_type
      ) t
    ),
    'hourly', (
      select coalesce(jsonb_agg(jsonb_build_object('hour', h.hour, 'total', h.total) order by h.hour), '[]'::jsonb)
      from (
        select extract(hour from created_at at time zone 'Asia/Seoul')::int as hour, count(*) as total
        from public.preregistrations
        where canceled_at is null and confirmed_at is not null
        group by 1
      ) h
    )
  );
$$;
