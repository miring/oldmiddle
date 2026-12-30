import { MEETING_PURPOSE_OPTIONS } from '../../config/copy'
import { MATCHING_COPY } from '../../config/matchingCopy'
import { SIGNUP_COPY } from '../../config/signupCopy'
import { COMPANION_TYPES } from '../../data/companionTypes'
import { findBlockedContent } from '../matching/diaryRules'
import { BAND_KEYS, DAY_KEYS } from '../matching/myInfoTypes'
import { REGIONS, isValidEmail } from '../preregister/preregisterOptions'
import type { SignupDraft } from './signupDraft'

type Option = { value: string; label: string }

export type SignupStep = {
  id: string
  /** SIGNUP_COPY.stages의 번호 (0부터) */
  stage: number
  title: string
  /** 확인 화면에서 쓰는 짧은 이름 */
  short: string
  /** 질문 아래 한 줄 (왜 묻는지, 고르는 방법) */
  note?: string
  optional?: boolean
} & (
  | { kind: 'single'; options: Option[] }
  /** max: 꼭 이 수만큼 고름 / exclusive: 고르면 다른 답을 지우는 답 */
  | { kind: 'multi'; options: Option[]; max?: number; exclusive?: string }
  | { kind: 'custom' }
)

const options = (...pairs: [string, string][]): Option[] => pairs.map(([value, label]) => ({ value, label }))

export const HEADLINE_MAX = 30
export const SENTENCE_MAX = 50
export const MIN_AGE = 45
export const MAX_AGE = 90
const AGE_GAP = 7

const availabilityCopy = MATCHING_COPY.myInfo.availability

/** 가입 질문. 한 화면에 하나씩 이 순서로 보여 줍니다 */
export const SIGNUP_STEPS: SignupStep[] = [
  // 1. 가입 확인
  { id: 'agree', stage: 0, kind: 'custom', title: '먼저 확인해 주세요', short: '약관과 서약' },
  { id: 'verify', stage: 0, kind: 'custom', title: '본인인증을 해 주세요', short: '본인인증', note: SIGNUP_COPY.verify.body },
  { id: 'email', stage: 0, kind: 'custom', title: '메일 주소를 알려 주세요', short: '메일 주소' },
  // 2. 기본 정보
  { id: 'gender', stage: 1, kind: 'single', title: '성별을 알려 주세요', short: '성별', options: options(['female', '여성'], ['male', '남성']) },
  { id: 'region', stage: 1, kind: 'custom', title: '지금 사는 곳은 어디인가요?', short: '사는 곳', note: '다른 회원에게는 시·군·구까지만 보여요.' },
  {
    id: 'marital', stage: 1, kind: 'single', title: '혼인 경험이 있으신가요?', short: '혼인 경험',
    note: '서로 편하게 시작하기 위한 질문이에요. 사유는 묻지 않아요.',
    options: options(['never', '없어요'], ['divorced', '이혼했어요'], ['widowed', '사별했어요']),
  },
  {
    id: 'children', stage: 1, kind: 'single', title: '자녀가 있으신가요?', short: '자녀',
    note: '함께하는 생활을 미리 그려 보기 위한 질문이에요.',
    options: options(['none', '없어요'], ['together', '있어요, 함께 살아요'], ['apart', '있어요, 따로 살아요']),
  },
  {
    id: 'work', stage: 1, kind: 'single', title: '요즘 일은 어떻게 하고 계세요?', short: '하는 일',
    note: '생활 리듬을 알기 위한 질문이에요. 직장 이름과 소득은 묻지 않아요.',
    options: options(['working', '일하고 있어요'], ['part', '조금씩 하고 있어요'], ['retiring', '곧 은퇴해요'], ['retired', '은퇴했어요']),
  },
  // 3. 관계와 생활
  {
    id: 'purpose', stage: 2, kind: 'multi', title: '어떤 만남을 바라세요?', short: '만남 목적',
    note: '여러 개 골라도 돼요. 겹치는 답이 있는 분을 추천해요.',
    options: MEETING_PURPOSE_OPTIONS.map(({ id, label }) => ({ value: id, label })),
  },
  {
    id: 'pace', stage: 2, kind: 'single', title: '만남의 속도는 어느 쪽이 편하세요?', short: '만남의 속도',
    options: options(['slow', '천천히 알아가고 싶어요'], ['quick', '마음이 맞으면 빨리 정하고 싶어요']),
  },
  {
    id: 'money', stage: 2, kind: 'single', title: '함께하게 된다면 생활비와 재산은?', short: '생활비와 재산',
    note: '재산 규모나 소득은 묻지 않아요. 생각이 맞는 분을 찾기 위한 질문이에요.',
    options: options(['separate', '각자 관리하고 싶어요'], ['shared-living', '생활비는 함께, 재산은 각자'], ['discuss', '그때 상의해서 정하고 싶어요']),
  },
  {
    id: 'home', stage: 2, kind: 'single', optional: true, title: '함께 살게 된다면 집은?', short: '사는 집',
    options: options(['mine', '지금 집에서'], ['new', '새로 구하고 싶어요'], ['apart', '함께 살 생각은 없어요'], ['unsure', '아직 모르겠어요']),
  },
  {
    id: 'family', stage: 2, kind: 'single', optional: true, title: '가족에게는 언제 알리고 싶으세요?', short: '가족에게 알리기',
    note: '서로의 생각을 존중하기 위한 질문이에요.',
    options: options(['early', '처음부터'], ['serious', '진지해지면'], ['unsure', '아직 생각 안 해 봤어요']),
  },
  {
    id: 'rhythm', stage: 2, kind: 'single', title: '나와 가장 가까운 모습은?', short: '동행 유형',
    note: '동행 유형 테스트를 하셨다면 결과를 미리 골라 두었어요.',
    options: COMPANION_TYPES.map(({ type, name, summary }) => ({ value: type, label: `${name}\n${summary}` })),
  },
  { id: 'availability', stage: 2, kind: 'custom', title: '주로 언제 만날 수 있으세요?', short: '만날 수 있는 때', note: '여러 개 골라도 돼요. 첫 만남은 낮 시간에 해요.' },
  // 4. 나를 보여 주기
  {
    id: 'morning', stage: 3, kind: 'single', title: '쉬는 날 아침, 나는?', short: '쉬는 날 아침',
    options: options(['walk', '일찍 나가 걷기'], ['tea', '느긋하게 차 한 잔'], ['varies', '그날그날 달라요']),
  },
  {
    id: 'care', stage: 3, kind: 'single', title: '몸을 돌보는 나만의 방법은?', short: '몸을 돌보는 방법',
    options: options(['exercise', '꾸준한 운동'], ['rest', '잘 먹고 잘 자기'], ['people', '사람 만나며 기분 전환']),
  },
  {
    id: 'upset', stage: 3, kind: 'single', title: '마음이 상했을 때 나는?', short: '마음이 상했을 때',
    options: options(['now', '바로 말하는 편'], ['later', '시간을 두고 말하는 편'], ['alone', '혼자 정리하는 편']),
  },
  {
    id: 'together', stage: 3, kind: 'single', title: '함께라면 가장 하고 싶은 일은?', short: '함께하고 싶은 일',
    options: options(['travel', '여행'], ['cafe', '맛집·카페'], ['meal', '집에서 함께 밥 먹기']),
  },
  {
    id: 'thanks', stage: 3, kind: 'single', title: '상대에게 가장 고마울 것 같은 순간은?', short: '고마운 순간',
    options: options(['listen', '내 이야기를 들어줄 때'], ['care', '나를 챙겨 줄 때'], ['space', '내 시간을 존중해 줄 때']),
  },
  {
    id: 'hobbies', stage: 3, kind: 'multi', max: 3, title: '하고 싶은 취미 3개를 골라 주세요', short: '하고 싶은 취미',
    options: ['산책', '등산', '여행', '음악 감상', '노래', '요리', '영화', '독서', '사진', '텃밭', '봉사', '운동', '춤', '그림', '맛집 찾기'].map((label) => ({ value: label, label })),
  },
  { id: 'headline', stage: 3, kind: 'custom', title: '나를 한 줄로 소개해 주세요', short: '한 줄 소개', note: '추천 카드에서 가장 먼저 보이는 글이에요.' },
  { id: 'sentences', stage: 3, kind: 'custom', optional: true, title: '문장을 이어 써 주세요', short: '자기소개', note: '쓰고 싶은 것만 쓰셔도 돼요.' },
  { id: 'photos', stage: 3, kind: 'custom', title: '사진을 올려 주세요', short: '사진' },
  // 5. 만나고 싶은 분
  { id: 'ageRange', stage: 4, kind: 'custom', title: '만나고 싶은 분의 나이는?', short: '나이', note: '조건이 맞지 않는 분에게는 내 프로필도 보이지 않아요.' },
  {
    id: 'partnerMarital', stage: 4, kind: 'multi', exclusive: 'any', title: '상대의 혼인 경험은?', short: '상대의 혼인 경험',
    options: options(['any', '상관없어요'], ['never', '없는 분'], ['divorced', '이혼한 분'], ['widowed', '사별한 분']),
  },
  {
    id: 'partnerChildren', stage: 4, kind: 'single', title: '상대의 자녀는?', short: '상대의 자녀',
    options: options(['any', '상관없어요'], ['apart', '자녀가 독립한 분'], ['none', '자녀가 없는 분']),
  },
  { id: 'smoking', stage: 4, kind: 'custom', title: '담배는 어떠세요?', short: '담배' },
  {
    id: 'drinking', stage: 4, kind: 'single', title: '술은 어떠세요?', short: '술',
    note: '조건으로 거르지 않고 참고로만 보여 드려요.',
    options: options(['no', '안 마셔요'], ['sometimes', '가끔 마셔요'], ['often', '즐겨요']),
  },
  {
    id: 'verifiedOnly', stage: 4, kind: 'single', title: '독신 확인된 분만 추천받을까요?', short: '독신 확인',
    note: '혼인관계증명서를 낸 분만 추천받으면 추천이 줄어들 수 있어요.',
    options: options(['any', '상관없어요'], ['verified', '확인된 분만 추천받을게요']),
  },
]

export const SMOKING_OPTIONS = {
  smoking: options(['no', '안 피워요'], ['yes', '피워요']),
  partnerSmoking: options(['any', '상관없어요'], ['no', '안 피우는 분만']),
}

export const CONSENTS = [
  { id: 'pledge', label: SIGNUP_COPY.agree.pledge, required: true },
  { id: 'terms', label: SIGNUP_COPY.agree.terms, required: true },
  { id: 'privacy', label: SIGNUP_COPY.agree.privacy, required: true },
  { id: 'marketing', label: SIGNUP_COPY.agree.marketing, required: false },
]

export const text = (draft: SignupDraft, id: string) => (typeof draft.answers[id] === 'string' ? (draft.answers[id] as string) : '')
export const list = (draft: SignupDraft, id: string) => (Array.isArray(draft.answers[id]) ? (draft.answers[id] as string[]) : [])

/** 나이 범위. 고르기 전에는 내 나이 ±7세 (45세 아래로는 내려가지 않음) */
export function ageRange(draft: SignupDraft): [number, number] {
  const mine = draft.verifiedAge ?? MIN_AGE
  const min = Number(text(draft, 'ageMin')) || Math.min(MAX_AGE, Math.max(MIN_AGE, mine - AGE_GAP))
  const max = Number(text(draft, 'ageMax')) || Math.min(MAX_AGE, mine + AGE_GAP)
  return [min, max]
}

function blockedError(value: string): string | null {
  const blocked = findBlockedContent(value)
  return blocked.length > 0 ? SIGNUP_COPY.errors.blocked(blocked.join('·')) : null
}

/** 그 질문에서 고쳐야 할 것. 없으면 null */
export function stepError(step: SignupStep, draft: SignupDraft): string | null {
  const e = SIGNUP_COPY.errors
  // '나중에'로 넘긴 질문도 쓰다 만 글에 연락처가 있으면 막습니다
  if (step.id === 'sentences') return blockedError(SIGNUP_COPY.sentences.map((_, i) => text(draft, `sentence${i}`)).join(' '))
  if (draft.skipped.includes(step.id)) return null
  if (step.kind === 'single') return text(draft, step.id) ? null : e.choose
  if (step.kind === 'multi') {
    const count = list(draft, step.id).length
    if (step.max) return count === step.max ? null : e.hobbies(step.max)
    return count > 0 ? null : e.chooseSome
  }
  switch (step.id) {
    case 'agree':
      return CONSENTS.every((item) => !item.required || draft.consents[item.id]) ? null : e.consent
    case 'verify':
      if (draft.verifiedAge === null) return e.verify
      return draft.verifiedAge < MIN_AGE ? SIGNUP_COPY.verify.under45Title : null
    case 'email':
      if (!text(draft, 'email').trim()) return e.emailEmpty
      return isValidEmail(text(draft, 'email')) ? null : e.emailInvalid
    case 'region':
      return text(draft, 'district') ? null : e.region
    case 'availability':
      return list(draft, 'days').length && list(draft, 'bands').length ? null : e.availability
    case 'headline':
      return text(draft, 'headline').trim() ? blockedError(text(draft, 'headline')) : e.headline
    case 'photos':
      if (!draft.photos[0]) return e.facePhoto
      return draft.photoPledge ? null : e.photoPledge
    case 'ageRange': {
      const [min, max] = ageRange(draft)
      return min > max ? e.ageRange : null
    }
    case 'smoking':
      return text(draft, 'smoking') && text(draft, 'partnerSmoking') ? null : e.smoking
    default:
      return null
  }
}

/** 확인 화면에 보여 줄 답. 답하지 않았으면 빈 글자 */
export function answerLabel(step: SignupStep, draft: SignupDraft): string {
  if (step.id !== 'sentences' && draft.skipped.includes(step.id)) return ''
  const labelOf = (all: Option[], value: string) => all.find((option) => option.value === value)?.label.split('\n')[0] ?? ''
  if (step.kind === 'single') return labelOf(step.options, text(draft, step.id))
  if (step.kind === 'multi') return list(draft, step.id).map((value) => labelOf(step.options, value)).join(', ')
  switch (step.id) {
    case 'email':
      return text(draft, 'email').trim()
    case 'region': {
      const province = REGIONS.find((region) => region.code === text(draft, 'province'))
      const district = province?.districts.find((item) => item.code === text(draft, 'district'))
      return [province?.name, district?.name].filter(Boolean).join(' ')
    }
    case 'availability':
      return [
        DAY_KEYS.filter((day) => list(draft, 'days').includes(day)).map((day) => availabilityCopy.days[day]).join('·'),
        BAND_KEYS.filter((band) => list(draft, 'bands').includes(band)).map((band) => availabilityCopy.bands[band]).join(', '),
      ].join(' / ')
    case 'headline':
      return text(draft, 'headline').trim()
    case 'sentences':
      return SIGNUP_COPY.sentences
        .map(({ label }, i) => [label, text(draft, `sentence${i}`).trim()])
        .filter(([, value]) => value)
        .map(([label, value]) => `${label} ${value}`)
        .join('\n')
    case 'photos':
      return draft.photos[0] ? `${draft.photos.filter(Boolean).length}장` : ''
    case 'ageRange':
      return ageRange(draft).map(SIGNUP_COPY.ageRange.unit).join(' ~ ')
    case 'smoking':
      return [
        `${SIGNUP_COPY.smoking.me} ${labelOf(SMOKING_OPTIONS.smoking, text(draft, 'smoking'))}`,
        `${SIGNUP_COPY.smoking.partner} ${labelOf(SMOKING_OPTIONS.partnerSmoking, text(draft, 'partnerSmoking'))}`,
      ].join('\n')
    default:
      return ''
  }
}
