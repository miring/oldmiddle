-- 관리자 페이지 확인용 가짜 신청 데이터 (dev 전용 — prod에서 절대 실행하지 않기)
-- 사용법: Supabase 대시보드 oldmiddle-dev → SQL Editor에 이 파일 전체를 붙여 넣고 Run
--
-- 가짜 데이터는 consent_version = 'dummy'로 표시합니다. 지울 때는 아래 한 줄:
--   delete from public.preregistrations where consent_version = 'dummy';
--
-- 메일은 암호화된 값이 아니라서 관리자 페이지 목록에 '***'로 보입니다(정상).
-- 다시 실행하면 이전 가짜 데이터를 지우고 새로 넣습니다.

delete from public.preregistrations where consent_version = 'dummy';

insert into public.preregistrations
  (gender, age_group, region_code, email_enc, email_hash, test_type, consent_version,
   marketing_agreed_at, created_at, confirm_sent_at, confirmed_at)
select
  g.gender,
  g.age_group,
  g.region_code,
  'dummy',
  'dummy-' || g.n,
  g.test_type,
  'dummy',
  case when random() < 0.5 then g.created_at end,
  g.created_at,
  -- 확인 대기는 방금 보낸 것처럼 (2일 지난 미확인은 새벽 자동 파기 대상이라)
  case when g.confirmed then g.created_at else now() end,
  case when g.confirmed then g.created_at + interval '10 minutes' end
from (
  select
    n,
    -- 여성 60%
    case when random() < 0.6 then 'female' else 'male' end as gender,
    (array['45-49','50-54','50-54','55-59','55-59','60-64','65+'])[1 + floor(random() * 7)::int] as age_group,
    -- 서울·경기를 많이, 나머지 지역은 조금
    (array['11680','11680','11710','11500','11500','11470','11350','11110',
           '41135','41135','41117','41131','41463',
           '28185','26260','27260','30200','12110','50110'])[1 + floor(random() * 19)::int] as region_code,
    (array['A','A','B','C','C','D', null])[1 + floor(random() * 7)::int] as test_type,
    -- 최근 30일, 저녁 시간대에 몰리게 (한국 시간 기준 대략 18~23시가 많음)
    least(now(), (
      date_trunc('day', now() at time zone 'Asia/Seoul')
      - floor(random() * 30)::int * interval '1 day'
      + make_interval(hours => (array[9,12,13,15,18,19,20,20,21,21,21,22,22,23])[1 + floor(random() * 14)::int],
                      mins => floor(random() * 60)::int)
    ) at time zone 'Asia/Seoul') as created_at,
    random() < 0.92 as confirmed
  from generate_series(1, 200) as n
) g;

-- 결과 확인: 확인 완료·대기 수
select count(*) filter (where confirmed_at is not null) as confirmed,
       count(*) filter (where confirmed_at is null) as pending
from public.preregistrations
where consent_version = 'dummy';
