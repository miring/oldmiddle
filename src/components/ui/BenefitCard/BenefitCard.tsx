import type { ReactNode } from 'react'
import { PREREGISTER_BENEFITS } from '../../../config/copy'
import { BenefitBanners } from './BenefitBanners'
import styles from './BenefitCard.module.css'

/**
 * 사전 신청 혜택 카드. 배지 + 혜택 배너 두 개(BenefitBanners, Figma 447:1218)
 * + [이벤트 자세히 보기]와 children(버튼 등)이 차례로 붙습니다.
 */
export function BenefitCard({ eventHref, children }: { eventHref: string; children?: ReactNode }) {
  return (
    <div className={`${styles.card} flex flex-col gap-4 p-5`}>
      <p className={`${styles.badge} self-start px-3 py-1`}>{PREREGISTER_BENEFITS.badge}</p>
      <BenefitBanners />
      <a href={eventHref} className={`${styles.link} self-start`}>
        {PREREGISTER_BENEFITS.detail}
      </a>
      {children}
    </div>
  )
}
