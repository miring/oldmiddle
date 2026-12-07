import type { ReactNode } from 'react'
import cup from '../../../assets/landing/event-cup.png'
import door from '../../../assets/landing/event-door.svg'
import { PREREGISTER_BENEFITS } from '../../../config/copy'
import styles from './BenefitCard.module.css'

/**
 * 사전 신청 혜택 배너 두 개 (Figma "이벤트" 447:1218 / 이벤트 자세히 보기 455:527)
 * 혜택 01 진한 초록 + 커피 컵 / 혜택 02 연한 초록 + 문 아이콘. 랜딩 혜택 카드(BenefitCard)와 #/event가 함께 씁니다.
 * href가 있으면 배너 전체가 그 주소로 가는 링크가 됩니다 (랜딩 → #/event). #/event 화면에서는 링크 없이 씁니다.
 */
export function BenefitBanners({ href }: { href?: string }) {
  const { coupon, invite } = PREREGISTER_BENEFITS
  return (
    <ul role="list" className="flex flex-col gap-3">
      <li>
        <Banner href={href} className={`${styles.coupon} relative flex items-center overflow-hidden py-4 pr-28 pl-5`}>
          <div className="flex min-w-0 flex-col gap-1">
            <p className={`${styles.label} self-start`}>{coupon.label}</p>
            <p className={styles.couponTitle}>{coupon.title}</p>
            <p className={styles.couponBody}>
              <strong className={styles.couponStrong}>사전 신청</strong>
              {coupon.body}
            </p>
          </div>
          <img src={cup} alt="" aria-hidden="true" className={`${styles.cup} absolute`} />
        </Banner>
      </li>
      <li>
        <Banner href={href} className={`${styles.invite} flex items-end gap-3 px-5 py-4`}>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className={`${styles.label} self-start`}>{invite.label}</p>
            <p className={styles.inviteTitle}>{invite.title}</p>
            <p className={styles.inviteBody}>
              <strong>사전 신청</strong>
              {invite.body}
            </p>
          </div>
          <span className={`${styles.doorCircle} flex shrink-0 items-center justify-center rounded-full`}>
            <img src={door} alt="" aria-hidden="true" className="size-10" />
          </span>
        </Banner>
      </li>
    </ul>
  )
}

/** 배너 상자. href가 있으면 링크, 없으면 그냥 상자 */
function Banner({ href, className, children }: { href?: string; className: string; children: ReactNode }) {
  if (!href) return <div className={className}>{children}</div>
  return (
    <a href={href} className={`${className} ${styles.bannerLink}`}>
      {children}
      <span className="sr-only">{PREREGISTER_BENEFITS.detail}</span>
    </a>
  )
}
