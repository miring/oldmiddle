import { useEffect, useRef } from 'react'
import { BackHeader } from '../../components/ui/BackHeader/BackHeader'
import { Badge } from '../../components/ui/Badge/Badge'
import { BenefitBanners } from '../../components/ui/BenefitCard/BenefitBanners'
import { Button } from '../../components/ui/Button/Button'
import { COPY, EVENT_COPY as C } from '../../config/copy'
import { site } from '../../config/site'
import { PREREGISTER_HASH, goBackTo, navigate } from '../quiz/quizRoute'
import styles from './EventPage.module.css'

/**
 * 사전 신청 이벤트 자세히 보기 (#/event, Figma "시연 · 이벤트 ③ 이벤트 자세히 보기" 455:514)
 * 소개 → 혜택 배너 → 이벤트 안내 표 → 꼭 읽어 주세요 → [사전 신청하기]·문의.
 * 모바일 디자인만 있어 넓은 화면에서도 같은 폭(--size-quiz-column-width)으로 가운데 둡니다.
 */
export function EventPage() {
  const titleRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    window.scrollTo(0, 0)
    titleRef.current?.focus()
  }, [])

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="sticky top-0 z-(--z-header)">
        <BackHeader title={C.header} onBack={() => goBackTo(`${window.location.pathname}${window.location.search}`)} />
      </div>
      <main className="mx-auto flex w-full max-w-(--size-quiz-column-width) flex-1 flex-col gap-8 px-6 pt-8 pb-10">
        <div className="flex flex-col gap-3">
          <Badge tone="gold">{C.badge}</Badge>
          <h1 ref={titleRef} tabIndex={-1} className={styles.title}>
            {C.title}
          </h1>
          <p className={styles.description}>{C.description}</p>
        </div>

        <BenefitBanners />

        <section aria-labelledby="event-info" className="flex flex-col gap-3">
          <h2 id="event-info" className={styles.sectionTitle}>
            {C.infoTitle}
          </h2>
          {/* 항목(dt)과 내용(dd)이 짝지어 읽히도록 dl */}
          <dl className={styles.info}>
            {C.info.map(({ term, detail }) => (
              <div key={term} className={`${styles.row} flex gap-3 px-5 py-4`}>
                <dt className={styles.term}>{term}</dt>
                <dd className={`${styles.detail} min-w-0 flex-1`}>{detail}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="event-notice" className="flex flex-col gap-3">
          <h2 id="event-notice" className={styles.sectionTitle}>
            {C.noticeTitle}
          </h2>
          <ul className={`${styles.notices} flex flex-col gap-2`}>
            {C.notices.map((notice) => (
              <li key={notice}>{notice}</li>
            ))}
          </ul>
        </section>

        <div className="flex flex-col gap-3">
          <Button onClick={() => navigate(PREREGISTER_HASH)}>{COPY.preregisterStart}</Button>
          <p className={styles.contact}>
            {C.contactLabel} <a href={`mailto:${site.business.email}`}>{site.business.email}</a>
          </p>
        </div>
      </main>
    </div>
  )
}
