import type { ReactNode } from 'react'
import { PREREGISTER_BENEFITS } from '../../../config/copy'
import { BenefitBanners } from './BenefitBanners'
import styles from './BenefitCard.module.css'

/**
 * 사전 신청 혜택 카드. 배지 + 혜택 배너 두 개(BenefitBanners, Figma 447:1218) + children(버튼 등).
 * 배너를 누르면 이벤트 자세히 보기(eventHref)로 갑니다.
 */
export function BenefitCard({ eventHref, children }: { eventHref: string; children?: ReactNode }) {
  return (
    <div className={`${styles.card} flex flex-col gap-4 p-5`}>
      <p className={`${styles.badge} self-start px-3 py-1`}>{PREREGISTER_BENEFITS.badge}</p>
      <BenefitBanners href={eventHref} />
      {children}
    </div>
  )
}
