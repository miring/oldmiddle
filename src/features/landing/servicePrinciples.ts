import badgeCheck from '../../assets/icons/badge-check.svg'
import coffee from '../../assets/icons/coffee.svg'
import lockKeyhole from '../../assets/icons/lock-keyhole.svg'
import letter from '../../assets/icons/letter.svg'

export type ServicePrinciple = {
  id: string
  /** 장식용 아이콘 (의미는 제목·설명 글로 전달) */
  icon: string
  title: string
  description: string
}

// 랜딩 "시연(時緣)이 준비하는 만남" 항목. 문구는 Figma "Trust principles" 기준입니다.
export const SERVICE_PRINCIPLES: ServicePrinciple[] = [
  {
    id: 'verification',
    icon: badgeCheck,
    title: '서로를 확인하는 첫 단계',
    description: '본인인증과 혼인 상태 서약, 최근 사진 확인을 거치는 절차를 준비하고 있어요.',
  },
  {
    id: 'private-profile',
    icon: lockKeyhole,
    title: '프로필은 필요한 분에게만',
    description: '누구나 둘러보는 공개 목록 대신, 추천된 두 분에게만 프로필을 보여드리고, 만날지는 직접 정하실 수 있게 할 예정이에요.',
  },
  {
    id: 'exchange-diary',
    icon: letter,
    title: '만나기 전, 교환일기 세 번',
    description: '질문에 한두 줄씩 답하며 서로를 천천히 알아가요. 두 분 모두 원할 때만 만남으로 이어질 예정이에요.',
  },
  {
    id: 'cafe-one-on-one',
    icon: coffee,
    title: '만남은 두 분이 편한 곳에서',
    description: '교환일기를 나눈 뒤 두 분 모두 원하시면, 시간과 장소를 함께 정해 만나실 수 있어요. 첫 만남은 낮 시간, 사람이 많은 카페를 권해 드려요.',
  },
]
