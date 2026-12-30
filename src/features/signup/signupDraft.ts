import { useSyncExternalStore } from 'react'

/**
 * 회원가입 입력값 (제출 전 임시 상태). 개인정보라 저장소에 남기지 않고 메모리에만 둡니다. 새로고침하면 사라집니다.
 * TODO(저장 로직): 회원 DB를 붙이면 단계마다 서버에 저장해, 중간에 나가도 이어서 하게 합니다 (설계안 '화면 원칙').
 */
export type SignupPhoto = { file: File; url: string }

export type SignupDraft = {
  /** 질문 id → 고른 답. 여러 개 고르는 질문은 배열 */
  answers: Record<string, string | string[]>
  consents: Record<string, boolean>
  /** 본인인증에서 받은 만 나이. 인증 전이면 null */
  verifiedAge: number | null
  /** [0] 얼굴 사진, [1]·[2] 평소 모습 */
  photos: (SignupPhoto | null)[]
  photoPledge: boolean
  /** '나중에 답하기'로 넘긴 질문 */
  skipped: string[]
  /** 확인 화면의 [고치기]로 들어온 질문. 끝나면 다음 질문이 아니라 확인 화면으로 돌아갑니다 */
  editing: string | null
}

const EMPTY: SignupDraft = {
  answers: { partnerMarital: ['any'], partnerChildren: 'any', partnerSmoking: 'any', verifiedOnly: 'any' },
  consents: {},
  verifiedAge: null,
  photos: [null, null, null],
  photoPledge: false,
  skipped: [],
  editing: null,
}

let draft = EMPTY
const listeners = new Set<() => void>()

function set(next: SignupDraft) {
  draft = next
  listeners.forEach((listener) => listener())
}

export const getSignupDraft = () => draft
export const updateSignup = (patch: Partial<SignupDraft>) => set({ ...draft, ...patch })
export const setSignupAnswer = (id: string, value: string | string[]) => set({ ...draft, answers: { ...draft.answers, [id]: value } })

export function setSignupPhoto(index: number, file: File | null) {
  const previous = draft.photos[index]
  if (previous) URL.revokeObjectURL(previous.url)
  const photos = draft.photos.map((photo, i) => (i === index ? file && { file, url: URL.createObjectURL(file) } : photo))
  set({ ...draft, photos })
}

export function resetSignup() {
  draft.photos.forEach((photo) => photo && URL.revokeObjectURL(photo.url))
  set(EMPTY)
}

export function useSignupDraft() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    () => draft,
  )
}
