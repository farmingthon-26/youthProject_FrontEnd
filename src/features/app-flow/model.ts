import type { InterestKey } from '@/entities/user-profile'

export type CategoryKey = Exclude<InterestKey, 'all'>

export type ScreenId =
  | 'home'
  | 'interest'
  | 'age'
  | 'region'
  | 'preview-housing'
  | 'preview-all'
  | 'preview-category'
  | 'condition-step-0'
  | 'condition-step-1'
  | 'condition-step-2'
  | 'housing-result'
  | 'rent-simulation'
  | 'category-result'
  | 'category-simulation'
  | 'policy-detail'
  | 'checklist'
  | 'saved'

export interface ScreenMeta {
  key: string
  id: ScreenId
  label: string
  category?: CategoryKey
}

export const SCREEN_CATALOG: ScreenMeta[] = [
  { key: 'home', id: 'home', label: '01 홈' },
  { key: 'interest', id: 'interest', label: '02 관심 분야' },
  { key: 'age', id: 'age', label: '03 나이' },
  { key: 'region', id: 'region', label: '04 거주지' },
  { key: 'preview-housing', id: 'preview-housing', label: '05 주거 혜택 미리보기', category: 'housing' },
  { key: 'preview-all', id: 'preview-all', label: '05 전체 혜택 미리보기' },
  { key: 'preview-category:job', id: 'preview-category', label: '05 일자리 미리보기', category: 'job' },
  { key: 'preview-category:education', id: 'preview-category', label: '05 교육·직업훈련 미리보기', category: 'education' },
  { key: 'preview-category:finance', id: 'preview-category', label: '05 금융·복지·문화 미리보기', category: 'finance' },
  { key: 'preview-category:startup', id: 'preview-category', label: '05 참여·기반 미리보기', category: 'startup' },
  { key: 'condition-step-0', id: 'condition-step-0', label: '06 추가 조건 0단계 · 현재 상태' },
  { key: 'condition-step-1:housing', id: 'condition-step-1', label: '07 주거 조건 · 거주 형태', category: 'housing' },
  { key: 'condition-step-1:job', id: 'condition-step-1', label: '07 일자리 조건', category: 'job' },
  { key: 'condition-step-1:education', id: 'condition-step-1', label: '07 교육 조건', category: 'education' },
  { key: 'condition-step-1:finance', id: 'condition-step-1', label: '07 금융·복지 조건', category: 'finance' },
  { key: 'condition-step-1:startup', id: 'condition-step-1', label: '07 참여·기반 조건', category: 'startup' },
  { key: 'condition-step-2', id: 'condition-step-2', label: '08 주거 조건 · 보증금/월세', category: 'housing' },
  { key: 'housing-result', id: 'housing-result', label: '09 주거 혜택 판정', category: 'housing' },
  { key: 'rent-simulation', id: 'rent-simulation', label: '10 월세 시뮬레이션', category: 'housing' },
  { key: 'category-result:job', id: 'category-result', label: '09 일자리 혜택 판정', category: 'job' },
  { key: 'category-simulation:job', id: 'category-simulation', label: '10 구직활동 시뮬레이션', category: 'job' },
  { key: 'category-result:education', id: 'category-result', label: '09 교육 혜택 판정', category: 'education' },
  { key: 'category-simulation:education', id: 'category-simulation', label: '10 교육비 시뮬레이션', category: 'education' },
  { key: 'category-result:finance', id: 'category-result', label: '09 금융·복지 혜택 판정', category: 'finance' },
  { key: 'category-simulation:finance', id: 'category-simulation', label: '10 적금 시뮬레이션', category: 'finance' },
  { key: 'category-result:startup', id: 'category-result', label: '09 참여·기반 혜택 판정', category: 'startup' },
  { key: 'category-simulation:startup', id: 'category-simulation', label: '10 사업화 자금 시뮬레이션', category: 'startup' },
  { key: 'policy-detail', id: 'policy-detail', label: '11 정책 상세' },
  { key: 'checklist', id: 'checklist', label: '12 준비 체크리스트' },
  { key: 'saved', id: 'saved', label: '13 저장한 혜택' },
]

export function findCatalogKey(screen: ScreenId, category: CategoryKey): string {
  const exact = SCREEN_CATALOG.find((item) => item.id === screen && item.category === category)
  if (exact) return exact.key
  return SCREEN_CATALOG.find((item) => item.id === screen)?.key ?? screen
}