-- 사전 신청 커피 쿠폰 추첨 (2027년 2월 말, 운영 DB에서 실행)
-- 마이그레이션이 아니라 db push로 실행되지 않습니다. Supabase SQL Editor에 붙여 넣어 단계별로 실행하세요.
--
-- 지킬 것
-- - 추첨(②)은 딱 한 번만 실행합니다. 다시 돌리면 결과가 바뀌어 공정성 근거가 사라집니다.
--   실수로 두 번 돌렸다면 지우지 말고 첫 번째 결과(drawn_at이 이른 쪽)를 쓰고 메모를 남깁니다.
-- - 실행 전에 운영자 본인·지인의 테스트 신청을 먼저 지웁니다.
-- - 이 표에는 신청 ID만 남기고 메일 주소는 남기지 않습니다.

-- ① 결과를 남길 표 (처음 한 번만)
create table if not exists admin.prize_draw (
  draw_no int not null,                 -- 1 = 본 추첨, 2 이상 = 재추첨
  preregistration_id uuid not null unique,
  eligible_count int not null,          -- 추첨 대상 수
  drawn_at timestamptz not null default now()
);
alter table admin.prize_draw enable row level security;  -- 운영자(서버)만 접근

-- ② 본 추첨: 아래 params의 인원·마감 시각만 바꿔서 실행
with params as (
  select 10 as winners,                                 -- 당첨 인원
         timestamptz '2027-02-28 00:00+09' as deadline  -- 사전 신청 마감 시각
)
insert into admin.prize_draw (draw_no, preregistration_id, eligible_count)
select 1, p.id, count(*) over ()
from public.preregistrations p, params
where p.confirmed_at is not null          -- 메일 확인 완료
  and p.canceled_at is null               -- 취소하지 않음
  and p.consent_version <> 'dummy'        -- 테스트 데이터 제외
  and p.created_at < params.deadline
order by random()
limit (select winners from params);

-- ③ 결과 확인
select * from admin.prize_draw order by draw_no, drawn_at;

-- ④ 재추첨 (7일 안에 응답이 없을 때, 1회): draw_no와 빈자리 수만 바꿔서 실행
-- with params as (
--   select 2 as draw_no, 1 as winners,
--          timestamptz '2027-02-28 00:00+09' as deadline
-- )
-- insert into admin.prize_draw (draw_no, preregistration_id, eligible_count)
-- select params.draw_no, p.id, count(*) over ()
-- from public.preregistrations p, params
-- where p.confirmed_at is not null
--   and p.canceled_at is null
--   and p.consent_version <> 'dummy'
--   and p.created_at < params.deadline
--   and p.id not in (select preregistration_id from admin.prize_draw)
-- order by random()
-- limit (select winners from params);
