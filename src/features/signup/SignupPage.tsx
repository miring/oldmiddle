import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import doneOpenDoor from '../../assets/preregister/done-open-door.webp'
import { BackHeader } from '../../components/ui/BackHeader/BackHeader'
import { Button } from '../../components/ui/Button/Button'
import { FieldMessage } from '../../components/ui/FieldMessage/FieldMessage'
import { ProgressBar } from '../../components/ui/ProgressBar/ProgressBar'
import { SIGNUP_COPY } from '../../config/signupCopy'
import { MEMBER_HOME_HASH } from '../matching/appRoute'
import { previewSignIn } from '../matching/memberSession'
import { HOME_HASH, goBackTo, navigate, SIGNUP_HASH, signupHash } from '../quiz/quizRoute'
import { getQuizAnswers } from '../quiz/quizAnswers'
import { calculateResult } from '../quiz/results'
import { getSignupDraft, resetSignup, setSignupAnswer, updateSignup, useSignupDraft } from './signupDraft'
import { SignupFields } from './SignupFields'
import { answerLabel, SIGNUP_STEPS, stepError, text, type SignupStep } from './signupSteps'
import styles from './Signup.module.css'

const c = SIGNUP_COPY
const REVIEW = 'review'
const DONE = 'done'

// 가입을 마쳤는지와 사진을 올렸는지 (완료 화면용). 주소로 바로 들어오면 null
let finished: { hasPhoto: boolean } | null = null

/**
 * 회원가입 (#/signup). 한 화면에 질문 하나씩, 5단계 → 확인 → 완료.
 * 더미 단계라 저장하지 않습니다. TODO(저장 로직): finish()에서 회원 정보를 저장하고 로그인합니다
 */
export function SignupPage({ stepId }: { stepId: string }) {
  const draft = useSignupDraft()
  const index = SIGNUP_STEPS.findIndex((step) => step.id === stepId)
  // 앞 질문을 건너뛰고 주소로 들어오면(새로고침 포함) 아직 답하지 않은 첫 질문으로
  const missing = SIGNUP_STEPS.findIndex((step) => stepError(step, draft))
  const limit = stepId === REVIEW ? SIGNUP_STEPS.length : index
  const redirect =
    stepId === DONE ? (finished ? null : SIGNUP_HASH) : limit > 0 && missing !== -1 && missing < limit ? signupHash(SIGNUP_STEPS[missing].id) : null

  useEffect(() => {
    if (redirect) navigate(redirect, { replace: true })
  }, [redirect])

  if (redirect) return null
  if (stepId === DONE) return <DoneScreen />
  if (stepId === REVIEW) return <ReviewScreen />
  if (index >= 0) return <StepScreen key={stepId} step={SIGNUP_STEPS[index]} index={index} />
  return <StartScreen />
}

/** 화면이 바뀌면 맨 위로 올리고 제목에 포커스 (화면 읽기 프로그램이 새 질문부터 읽도록) */
function useHeadingFocus() {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    window.scrollTo(0, 0)
    ref.current?.focus({ preventScroll: true })
  }, [])
  return ref
}

function StartScreen() {
  const headingRef = useHeadingFocus()
  return (
    <div className="flex min-h-dvh flex-col">
      <BackHeader title={c.header} onBack={() => goBackTo(HOME_HASH)} />
      <main className="mx-auto flex w-full max-w-(--size-quiz-column-width) flex-1 flex-col gap-7 px-6 pt-7 pb-8">
        <div className="flex flex-1 flex-col gap-7">
          <div className="flex flex-col gap-3">
            <h1 ref={headingRef} tabIndex={-1} className={styles.title}>
              {c.start.title}
            </h1>
            <p className={styles.note}>{c.start.body}</p>
          </div>
          <div className={`${styles.box} flex flex-col gap-2 p-5`}>
            <h2 className={styles.legend}>{c.start.itemsTitle}</h2>
            <ul className={`${styles.guide} flex flex-col gap-1`}>
              {c.start.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
        <Button arrow="forward" onClick={() => navigate(signupHash(SIGNUP_STEPS[0].id))}>
          {c.start.button}
        </Button>
      </main>
    </div>
  )
}

function StepScreen({ step, index }: { step: SignupStep; index: number }) {
  const draft = useSignupDraft()
  const headingRef = useHeadingFocus()
  const id = useId()
  const [showError, setShowError] = useState(false)
  const error = showError ? stepError(step, draft) : null
  const editing = draft.editing === step.id
  const canSkip = step.optional || step.id === 'photos'

  // 같은 탭에서 동행 유형 테스트를 했으면 결과를 미리 골라 둡니다
  useEffect(() => {
    if (step.id !== 'rhythm' || text(getSignupDraft(), 'rhythm')) return
    const type = calculateResult(getQuizAnswers())
    if (type) setSignupAnswer('rhythm', type)
  }, [step.id])

  const goNext = () => {
    const next = SIGNUP_STEPS[index + 1]
    if (editing) goBackTo(signupHash(REVIEW))
    else navigate(signupHash(next ? next.id : REVIEW))
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    updateSignup({ skipped: draft.skipped.filter((item) => item !== step.id) })
    if (stepError(step, getSignupDraft())) return setShowError(true)
    goNext()
  }

  // 나중에 하기: 이미 고른 사진은 지우지 않고, 얼굴 사진·확인 체크만 건너뜁니다
  const skip = () => {
    updateSignup({ skipped: [...draft.skipped.filter((item) => item !== step.id), step.id] })
    if (stepError(step, getSignupDraft())) return setShowError(true)
    goNext()
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="sticky top-0 z-(--z-header)">
        <BackHeader title={c.header} onBack={() => goBackTo(index > 0 ? signupHash(SIGNUP_STEPS[index - 1].id) : SIGNUP_HASH)} />
      </div>
      <main className="mx-auto flex w-full max-w-(--size-quiz-column-width) flex-1 flex-col px-6 pt-4 pb-8">
        <form className="flex flex-1 flex-col gap-7" onSubmit={submit} noValidate>
          <div className="flex flex-1 flex-col gap-7">
            <div className="flex flex-col gap-3">
              <p className={styles.stage}>{c.stageLabel(step.stage + 1, c.stages.length, c.stages[step.stage])}</p>
              <ProgressBar value={index + 1} max={SIGNUP_STEPS.length} label={c.progress} />
            </div>
            <div className="flex flex-col gap-2">
              <h1 id={`${id}-title`} ref={headingRef} tabIndex={-1} className={styles.title}>
                {step.title}
              </h1>
              {step.note && <p className={styles.note}>{step.note}</p>}
            </div>
            <SignupFields step={step} labelledBy={`${id}-title`} describedBy={error ? `${id}-error` : undefined} />
            <div role="alert">
              <FieldMessage id={`${id}-error`} error={error} />
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <Button type="submit">{editing ? c.saveEdit : c.next}</Button>
            {canSkip && (
              <Button variant="secondary" onClick={skip}>
                {step.id === 'photos' ? c.photos.later : c.later}
              </Button>
            )}
            {step.id === 'photos' && <p className={`${styles.note} text-center`}>{c.photos.laterNote}</p>}
          </div>
        </form>
      </main>
    </div>
  )
}

function ReviewScreen() {
  const draft = useSignupDraft()
  const headingRef = useHeadingFocus()
  useEffect(() => {
    updateSignup({ editing: null })
  }, [])

  const edit = (stepId: string) => {
    updateSignup({ editing: stepId })
    navigate(signupHash(stepId))
  }
  const finish = () => {
    finished = { hasPhoto: Boolean(draft.photos[0]) && !draft.skipped.includes('photos') }
    navigate(signupHash(DONE), { replace: true })
    resetSignup()
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="sticky top-0 z-(--z-header)">
        <BackHeader title={c.header} onBack={() => goBackTo(signupHash(SIGNUP_STEPS[SIGNUP_STEPS.length - 1].id))} />
      </div>
      <main className="mx-auto flex w-full max-w-(--size-quiz-column-width) flex-1 flex-col gap-7 px-6 pt-4 pb-8">
        <div className="flex flex-col gap-2">
          <h1 ref={headingRef} tabIndex={-1} className={styles.title}>
            {c.review.title}
          </h1>
          <p className={styles.note}>{c.review.body}</p>
        </div>
        {c.stages.map((stage, stageIndex) => {
          // 약관·본인인증은 다시 고칠 것이 없어 뺍니다
          const steps = SIGNUP_STEPS.filter((step) => step.stage === stageIndex && step.id !== 'agree' && step.id !== 'verify')
          return (
            <section key={stage} className="flex flex-col gap-3">
              <h2 className={styles.legend}>{stage}</h2>
              <dl className={`${styles.box} px-4`}>
                {steps.map((step) => (
                  <div key={step.id} className={`${styles.reviewRow} flex items-center gap-3 py-3`}>
                    <div className="min-w-0 flex-1">
                      <dt className={styles.note}>{step.short}</dt>
                      <dd className={styles.answer}>{answerLabel(step, draft) || c.review.empty}</dd>
                    </div>
                    <button type="button" className={`${styles.edit} shrink-0 px-2`} aria-label={c.review.editFor(step.short)} onClick={() => edit(step.id)}>
                      {c.review.edit}
                    </button>
                  </div>
                ))}
              </dl>
            </section>
          )
        })}
        <Button onClick={finish}>{c.review.submit}</Button>
      </main>
    </div>
  )
}

function DoneScreen() {
  const headingRef = useHeadingFocus()
  return (
    <div className="flex min-h-dvh flex-col">
      <BackHeader title={c.done.header} />
      <main className="mx-auto flex w-full max-w-(--size-quiz-column-width) flex-1 flex-col gap-8 px-6 pt-6 pb-8">
        <div className="flex flex-1 flex-col items-center gap-4 text-center">
          <img src={doneOpenDoor} alt="" className="size-40 object-contain" />
          <h1 ref={headingRef} tabIndex={-1} className={styles.title}>
            {c.done.title}
          </h1>
          <p className={styles.note}>{finished?.hasPhoto ? c.done.withPhoto : c.done.withoutPhoto}</p>
          <p className={styles.note}>{c.done.single}</p>
        </div>
        <div className="flex flex-col gap-3">
          <Button
            onClick={() => {
              previewSignIn()
              navigate(MEMBER_HOME_HASH, { replace: true })
            }}
          >
            {c.done.button}
          </Button>
          <p className={`${styles.note} text-center`}>{c.done.preview}</p>
        </div>
      </main>
    </div>
  )
}
