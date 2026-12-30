import { topicParticle } from '../utils/korean'
import { site } from './site'

// 여러 화면에서 같은 뜻으로 쓰는 문구. 고칠 때는 여기 한 곳만 고칩니다.
export const COPY = {
  /** 사전 신청에서 받지 않는 정보 (랜딩 "부담 없는 사전 신청", 사전 신청 폼) */
  notCollected: '이름, 생년월일, 상세 주소, 사진은 묻지 않아요.',
  /** 대상 배지 (랜딩·정식 홈 첫 화면, 신청 폼) */
  audienceBadge: '45세 이상 전용',
  /** 서비스 한 줄 소개 (랜딩·정식 홈 첫 화면). 나이는 위 배지에서 알리므로 반복하지 않음 */
  audience: '싱글을 위한 일상 동행 서비스',
  /** 결과 화면 하단 사전 신청 버튼 */
  preregisterStart: '사전 신청하기',
  /** 사전 신청 폼 제출 버튼 (항상 누를 수 있음, 누르면 검사) */
  preregisterSubmit: '신청하기',
} as const

/** 사전 신청 폼 안내·오류 문구. 오류는 무엇을 고치면 되는지 말합니다. */
export const PREREGISTER_FORM_COPY = {
  /** 신청 버튼 아래 안내 */
  optionalNote: '선택 항목은 체크하지 않아도 신청돼요',
  emailHint: '신청 확인 메일과 오픈 소식을 보내 드릴 주소예요. 전화로 권유하지 않아요.',
  errors: {
    gender: '성별을 골라 주세요',
    age: '연령대를 골라 주세요',
    province: '사는 시·도를 골라 주세요',
    district: '사는 시·군·구를 골라 주세요',
    emailEmpty: '메일 주소를 입력해 주세요',
    emailInvalid: '메일 주소를 다시 확인해 주세요 (예: hong@naver.com)',
    consent: '필수 항목에 동의해 주세요',
  },
} as const

/** 신청 전 확인 바텀시트 "이대로 신청할까요?" */
export const PREREGISTER_CONFIRM_COPY = {
  title: '이대로 신청할까요?',
  labels: {
    email: '메일 주소',
    region: '사는 지역',
    age: '연령대',
    gender: '성별',
    marketing: '혜택·이벤트 소식',
  },
  marketingYes: '받음',
  marketingNo: '받지 않음',
  notice: '신청하면 이 주소로 확인 메일이 가요. 메일 속 버튼을 눌러야 신청이 끝나요.',
  confirm: '이대로 신청하기',
  confirming: '신청하는 중…',
  edit: '고치기',
  failed: '신청하지 못했어요. 잠시 후 [이대로 신청하기]를 다시 눌러 주세요.',
  alreadyRegistered: '이미 사전 신청한 메일 주소예요. 서비스를 시작하면 이 주소로 알려 드릴게요.',
  mailFailed: '확인 메일을 보내지 못했어요. 메일 주소를 확인하고 다시 눌러 주세요.',
  tooMany: '신청 시도가 많아 잠시 멈췄어요. 10분쯤 뒤에 다시 눌러 주세요.',
} as const

/** 신청 뒤 '메일함을 확인해 주세요' 화면 */
export const PREREGISTER_CHECK_EMAIL_COPY = {
  header: '메일 확인',
  title: '메일함을 확인해 주세요',
  /** 메일 주소는 이 문장 위에 따로 크게 보여 줌 (새로고침해 주소를 모르면 주소 줄만 숨김) */
  body: '이 주소로 확인 메일을 보냈어요. 메일 속 [신청 확인하기] 버튼을 누르면 신청이 끝나요.',
  tips: [
    '메일이 안 보이면 스팸메일함이나 프로모션함도 확인해 주세요.',
    '2일 안에 확인하지 않으면 신청 정보는 자동으로 지워져요.',
  ],
  retry: '메일 주소를 잘못 입력했어요',
  home: '첫 화면으로',
} as const

/** 확인 메일 속 링크를 눌렀을 때 (#/confirm/<토큰>) */
export const PREREGISTER_CONFIRM_LINK_COPY = {
  checking: '신청을 확인하고 있어요',
  notFoundTitle: '확인할 신청을 찾지 못했어요',
  notFoundBody: '이미 취소했거나, 2일이 지나 신청 정보가 지워졌을 수 있어요. 다시 신청해 주세요.',
  expiredTitle: '확인 기간이 지났어요',
  expiredBody: '확인 메일을 받은 지 2일이 지났어요. 다시 신청해 주시면 새 확인 메일을 보내 드려요.',
  failedTitle: '확인하지 못했어요',
  failedBody: '잠시 후 메일 속 버튼을 다시 눌러 주세요.',
  again: '다시 신청하기',
  home: '첫 화면으로',
} as const

/** 사전 신청 취소 화면 (접수 완료 메일의 취소 링크로 들어옴) */
export const PREREGISTER_CANCEL_COPY = {
  header: '사전 신청 취소',
  title: '사전 신청을 취소할까요?',
  body: '취소하면 남겨 주신 정보를 바로 지우고, 서비스 시작 안내도 보내지 않아요.',
  confirm: '신청 취소하기',
  confirming: '취소하는 중…',
  keep: '취소하지 않기',
  doneTitle: '사전 신청을 취소했어요',
  doneBody: '남겨 주신 정보를 모두 지웠어요. 관심 가져 주셔서 고마워요.',
  notFoundTitle: '취소할 신청을 찾지 못했어요',
  notFoundBody: '이미 취소했거나 보관 기간이 지나 정보가 지워졌을 수 있어요.',
  failed: '취소하지 못했어요. 잠시 후 다시 눌러 주세요.',
  home: '첫 화면으로',
} as const

/** 사전 신청 완료 화면 */
export const PREREGISTER_DONE_COPY = {
  header: '신청 완료',
  title: '사전 신청이 완료되었어요',
  /** 제목 아래 감성 문장. 화면이 열릴 때 하나를 무작위로 골라 보여 줌 */
  warmLines: [
    '오늘 낸 한 걸음이 따뜻한 인연으로 이어지길 바라요.',
    '좋은 인연은 서두르지 않아도 제때 찾아와요.',
    '함께 걷고 싶은 길이 생기면, 하루가 조금 더 환해져요.',
    '새로운 계절처럼, 새로운 인연도 천천히 다가와요.',
    '인생의 다음 장은 생각보다 따뜻할 거예요.',
  ],
  regionCount: (region: string, count: number) => `${region}에서 ${count}명이 먼저 신청했어요`,
  regionOpen: (region: string) => `${region}에서 사전 신청을 받고 있어요`,
  /** 같은 지역 카드 안내. strong 부분만 굵게 강조 (앞 + 강조 + 뒤로 이어 붙여 한 문장) */
  notify: {
    before: '서비스를 시작하면 ',
    strong: '이메일로 가장 먼저',
    after: ' 알려 드릴게요.',
  },
  /** 사전 신청 혜택. title이 비어 있으면 혜택 카드 전체를 숨깁니다 (docs/운영-준비.md "동의서 빈칸"과 함께 채움) */
  benefit: {
    badge: '사전 신청 혜택',
    title: '커피 쿠폰 추첨에 자동으로 응모됐어요',
    note: '2월 말에 20분을 추첨해, 당첨되신 분께만 메일로 알려 드려요. · 정식 오픈 때 먼저 초대 · 베타 기간 무료',
  },
  resultSummary: (myType: string, matchType: string) => `내 유형 ${myType} · 잘 맞는 유형 ${matchType}`,
  resultLink: '결과 다시 보기',
  channel: '카카오톡 채널 추가하기',
  channelNote: '선택 · 채널을 추가하면 문의도 카카오톡으로 할 수 있어요',
  /** 첫 화면의 서비스 소개 섹션으로 가는 링크 */
  aboutLink: `${site.serviceName}${topicParticle(site.serviceName)} 어떤 곳인가요?`,
  /** 서비스 소개 링크 아래 안심 문구 */
  reassurance: '전화로 연락드리거나 가입을 권하지 않아요.',
}

/**
 * 사전 신청 동의서 판(version). 아래 동의 문구를 고치면 이 값도 올립니다.
 * 저장할 때 consent_version으로 함께 남겨, 어느 문구에 동의했는지 알 수 있게 합니다.
 */
export const CONSENT_VERSION = '2026-12-v7'

/**
 * 사전 신청 동의 항목 [보기] 내용.
 * [ ]로 된 부분은 아직 정하지 않은 값입니다 (docs/운영-준비.md "동의서 빈칸").
 */
/** 메일 주소와 성별·연령대·지역·테스트 유형의 보관 기간 (같은 기간이라 한 곳에서 관리) */
const PREREGISTER_RETENTION = '정식 오픈 후 6개월 또는 신청일로부터 1년 중 먼저 오는 날까지'

export const CONSENT_COPY = {
  /** 동의 행 이름 (체크박스 옆 문구) */
  labels: {
    all: '전체 동의 (선택 포함)',
    notice: '[필수] 45세 이상이며, 사전 신청 안내를 확인했어요',
    privacy: '[필수] 개인정보 수집·이용에 동의해요',
    marketing: '[선택] 혜택·이벤트 등 광고성 정보를 받을게요',
  },
  /** [보기] 펼친 내용 맨 아래 버튼: 아직 체크 전 / 이미 체크됨 */
  actions: {
    agree: '동의하고 닫기',
    close: '닫기',
  },
  /** ① (필수) 사전 신청 안내 */
  notice: [
    '사전 신청은 회원 가입이 아니며, 비용이 들지 않아요.',
    `${site.serviceName}${topicParticle(site.serviceName)} 45세 이상 싱글을 위한 서비스예요. 정식 가입 때 휴대폰 본인인증과 혼인 상태 서약이 있으며, 사실과 다르면 가입할 수 없어요.`,
    '오픈 일정과 지역은 신청 현황에 따라 정하며, 이메일로 알려 드려요. 전화로 권유하지 않아요.',
    '테스트 결과는 재미로 보는 결과이며, 만남을 보장하지 않아요.',
    '사전 신청 혜택: ① 메일 확인을 마친 사전 신청자 중 추첨으로 20분께 커피 모바일 쿠폰을 드려요. 추첨은 2027년 2월 말이고, 당첨되신 분께만 메일로 알려 드려요. 쿠폰을 받으려면 휴대폰 번호를 따로 받고, 쿠폰을 보낸 뒤 바로 지워요. ② 정식 오픈 때 사전 신청하신 분을 먼저 초대하고, 베타 기간에는 무료로 이용할 수 있어요.',
    '언제든 접수 완료 메일 속 취소 링크나 help@shiyeon.co.kr 문의로 취소할 수 있고, 취소하면 바로 지워요.',
  ],
  /** ② (필수) 개인정보 수집·이용 — 항목별 무엇을 / 왜 / 언제까지 */
  privacy: {
    labels: { why: '왜', until: '언제까지' },
    rows: [
      {
        what: '메일 주소',
        why: '신청을 확인하고 오픈 소식을 알려 드리며, 중복 신청을 막기 위해',
        until: PREREGISTER_RETENTION,
      },
      {
        what: '성별, 연령대, 사는 지역(시·군·구), 테스트 유형',
        why: '어느 지역부터 문을 열지 정하는 통계를 내기 위해',
        until: PREREGISTER_RETENTION,
      },
      {
        what: '접속 기록(IP, 시간, 기기)',
        why: '장난 신청을 막기 위해',
        until: '3개월',
      },
    ],
    notes: [
      '신청을 취소하면 바로 지워요.',
      '신청 정보는 대한민국(서울)에 있는 Supabase 서버에 저장돼요. 메일은 미국의 메일 발송 업체 Resend를 통해 보내요.',
      '동의하지 않을 수 있지만, 그러면 사전 신청과 오픈 안내를 받을 수 없어요. 결과는 그대로 볼 수 있어요.',
    ],
  },
  /** ③ (선택) 광고성 정보 수신 */
  marketing: [
    '출시 혜택, 이벤트, 새 테스트 소식을 이메일로 보내 드려요.',
    '오전 8시부터 오후 9시 사이에만 보내요.',
    '발송은 메일 발송 업체 Resend(미국)가 맡아요.',
    '동의하지 않아도 사전 신청과 오픈 안내는 그대로 받아요.',
    '언제든 무료로 그만 받을 수 있어요.',
  ],
} as const

/** 정식 홈 요금 (Figma 데스크톱 "Pricing" 기준). 금액·포함 내용을 바꿀 때는 여기만 고칩니다. 보일지는 site.showPricing */
export const HOME_PRICING_COPY = {
  /** 제목 아래 안내. 랜딩·동의서의 '베타 기간 무료' 약속과 맞춤. 유료 운영을 시작하면 지웁니다 */
  betaNote: '베타 기간에는 모두 무료예요. 아래는 베타가 끝난 뒤의 요금이에요.',
  plans: [
    { name: '가입 심사', price: '무료', detail: '최근 사진 확인 · 독신 확인(선택)' },
    { name: '베이직', price: '월 2.9만원', detail: '월 4명 추천 · 약속\u00a0잡기 1회' },
    { name: '스탠다드', price: '월 4.9만원', detail: '월 8명 추천 · 약속\u00a0잡기 2회' },
    // 큐레이션(운영자가 골라 소개)은 2026-11-03 보류: 통신판매업으로 시작하는 동안 내지 않음 (기획서 10장·11장)
  ],
  /** 카드 아래 안내 */
  note: '추가 추천 1회 5,000원 · 휴회 월 3,000원 · 추가 수수료 없음 · 남은 횟수는 일할 환불',
} as const

/**
 * 정식 홈에서 횟수를 말하는 문구. 요금 카드와 같은 말('추천 N명', '약속 잡기 N회')을 씁니다.
 * '만남 주선'·'주선'은 쓰지 않습니다 (2026-11-03 기획 변경, 통신판매업으로 시작)
 */
export const HOME_COUNT_COPY = {
  /** ② '한 달에 정해진 만큼' 카드 설명 */
  monthlyCard: "'인연이 오는 날' 저녁 8시에 조건이 맞는 분을 정해진 수만큼 추천해요.",
  /** ③ 이용 흐름 교환일기 안내 */
  diaryNote: '교환일기에서 마무리돼도 추천과 약속\u00a0잡기 횟수는 줄지 않아요.',
} as const

/**
 * 만남 목적 선택지 (2026-11-03 기획 변경). '결혼 의향' 항목은 두지 않습니다.
 * TODO(가입·프로필 화면): 만남 목적을 묻는 화면이 생기면 이 목록을 그대로 씁니다
 */
export const MEETING_PURPOSE_OPTIONS = [
  { id: 'serious', label: '진지한 교제' },
  { id: 'companion', label: '동반자' },
  { id: 'friends-first', label: '친구부터' },
] as const

/** 정식 홈 자주 묻는 질문 (Figma "FAQ"). 첫 질문은 펼친 채 시작합니다 */
export const HOME_FAQ_COPY = [
  {
    id: 'privacy',
    question: '주변 사람이 알게 될까요?',
    answer: '둘러보기와 검색이 없어, 내 프로필은 나를 추천받은 분에게만 보여요. 알림에도 이름이나 내용을 띄우지 않아요.',
  },
  {
    id: 'documents',
    question: '서류를 꼭 내야 하나요?',
    answer:
      "아니요. 본인인증과 혼인 상태 서약, 최근 사진만 있으면 가입할 수 있어요. 혼인관계증명서(일반)를 내시면 프로필에 '독신 확인' 배지가 붙어요.",
  },
  {
    id: 'contact',
    question: '제 연락처는 언제 알려지나요?',
    answer:
      '첫 만남 전에는 번호를 주고받지 않고 만남 채팅으로만 연락해요. 만난 뒤 두 분 모두 "또 만나고 싶어요"를 누르면 그때 서로의 번호가 공개돼요.',
  },
  {
    id: 'first-intro',
    question: '가입하면 언제 추천받나요?',
    answer: "사진 확인이 끝나면, 매주 '인연이 오는 날' 저녁 8시에 추천이 도착해요.",
  },
  {
    id: 'leave',
    question: '그만두려면 어떻게 하나요?',
    answer: '내 정보에서 언제든 쉬거나 그만둘 수 있어요. 남은 추천·약속\u00a0잡기 횟수는 날짜만큼 계산해 돌려드려요.',
  },
]

/** 정식 홈 마지막 권유 (Figma "Closing") */
export const HOME_CLOSING_COPY = {
  lines: ['모든 인연에는 때가 있대요.', '지금이 그때일지도 몰라요.'],
  button: '가입하기',
} as const

/** 푸터 링크 (랜딩·정식 홈, 회원 화면 '내 정보 › 서비스 안내'도 같은 값). 주소가 비어 있으면 그 링크를 숨깁니다. 예시 값은 footerContent.ts */
export const FOOTER_LINKS = [
  { label: '이용약관', href: site.termsUrl },
  { label: '개인정보 처리방침', href: site.privacyUrl, strong: true },
  { label: 'help@shiyeon.co.kr', href: site.contactUrl }, // 문의하기: 메일 주소를 그대로 보여 줌
]

/** 사전 신청 혜택 카드 (랜딩 히어로·사전 신청 섹션). 동의서 ①·신청 완료 화면 혜택 카드와 같은 내용으로 맞춤 */
export const PREREGISTER_BENEFITS = {
  badge: '사전 신청 혜택',
  // body는 굵은 '사전 신청' 뒤에 이어지는 말 (Figma 447:1218)
  coupon: { label: '혜택 01', title: '커피 쿠폰 · 20명 추첨', body: '하시면 추첨을 통해 커피 모바일 쿠폰을 드려요.' },
  invite: { label: '혜택 02', title: '정식 오픈 때 먼저 초대', body: '하신 분부터 초대해요. 베타 기간에는 무료예요.' },
  detail: '이벤트 자세히 보기',
} as const

/**
 * 이벤트 자세히 보기 (#/event, Figma 455:514). 혜택 배너는 PREREGISTER_BENEFITS, 버튼은 COPY.preregisterStart를 함께 씀.
 * 동의서 ①(CONSENT_COPY.notice)의 혜택 문장, 신청 완료 화면(PREREGISTER_DONE_COPY.benefit)과 내용을 맞출 것
 */
export const EVENT_COPY = {
  header: '사전 신청 이벤트',
  badge: '2월 말 추첨',
  title: '사전 신청하고\n커피 한 잔 받아 가세요',
  description: '메일 확인까지 마치면 따로 응모하지 않아도 추첨에 들어가요.',
  infoTitle: '이벤트 안내',
  info: [
    { term: '대상', detail: '메일 확인까지 마치고, 추첨일까지 신청을 취소하지 않은 분' },
    { term: '응모', detail: '사전 신청하면 자동 응모 · 메일 주소 하나당 1번' },
    { term: '경품', detail: '커피 모바일 쿠폰 1잔 · 20명' },
    { term: '추첨', detail: '2027년 2월 말' },
    { term: '발표', detail: '당첨되신 분께만 메일로 알려 드려요' },
    { term: '받는 방법', detail: '메일 속 링크에서 휴대폰 번호를 입력하면 문자로 쿠폰을 보내 드려요' },
  ],
  noticeTitle: '꼭 읽어 주세요',
  notices: [
    '당첨 메일을 받고 7일 안에 번호를 입력하지 않으면 당첨이 취소되고 다시 추첨해요.',
    '휴대폰 번호는 쿠폰을 보낸 뒤 바로 지워요. 오픈 안내나 광고에 쓰지 않아요.',
    '추첨 전에 신청을 취소하면 응모도 함께 취소돼요.',
    '쿠폰 종류는 사정에 따라 같은 금액의 다른 커피 쿠폰으로 바뀔 수 있어요.',
  ],
  /** 뒤에 site.business.email이 붙음 */
  contactLabel: '문의',
} as const
