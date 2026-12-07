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
    description: '누구나 둘러보는 공개 목록 대신, 연결된 상대에게만 프로필을 보여드릴 예정이에요.',
  },
  {
    id: 'exchange-diary',
    icon: letter,
    title: '만나기 전, 편지 세 통',
    description: '연결된 두 분은 바로 약속하지 않고 교환일기를 세 번 주고받아요. 두 분 모두 원할 때만 만남으로 이어질 예정이에요.',
  },
  {
    id: 'cafe-one-on-one',
    icon: coffee,
    title: '가까운 카페에서, 일대일로',
    description: '편지를 나눈 두 분이 낮 시간, 가까운 공개 카페에서 만날 수 있도록 시간과 장소 조율을 도울 예정이에요.',
  },
]
