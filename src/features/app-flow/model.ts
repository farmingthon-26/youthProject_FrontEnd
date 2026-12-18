import type { InterestKey } from '@/entities/user-profile'

export type CategoryKey = Exclude<InterestKey, 'all'>

export type ScreenId =
  | 'home'
  | 'interest'
  | 'age'
  | 'region'
  | 'education'
  | 'preview-housing'
  | 'preview-all'
  | 'preview-category'
  | 'extra-conditions'
  | 'policy-detail'
  | 'checklist'
  | 'future-benefits'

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
  { key: 'education', id: 'education', label: '05 학력' },
  { key: 'preview-housing', id: 'preview-housing', label: '06 주거 혜택 미리보기', category: 'housing' },
  { key: 'preview-all', id: 'preview-all', label: '06 전체 혜택 미리보기' },
  { key: 'preview-category:job', id: 'preview-category', label: '06 일자리 미리보기', category: 'job' },
  { key: 'preview-category:education', id: 'preview-category', label: '06 교육·직업훈련 미리보기', category: 'education' },
  { key: 'preview-category:finance', id: 'preview-category', label: '06 금융·복지·문화 미리보기', category: 'finance' },
  { key: 'preview-category:startup', id: 'preview-category', label: '06 참여·기반 미리보기', category: 'startup' },
  { key: 'extra-conditions', id: 'extra-conditions', label: '07 나의 추가 조건' },
  { key: 'policy-detail', id: 'policy-detail', label: '08 정책 상세' },
  { key: 'checklist', id: 'checklist', label: '09 준비 체크리스트' },
  { key: 'future-benefits', id: 'future-benefits', label: '10 미래 혜택 추천' },
]

export function findCatalogKey(screen: ScreenId, category: CategoryKey): string {
  const exact = SCREEN_CATALOG.find((item) => item.id === screen && item.category === category)
  if (exact) return exact.key
  return SCREEN_CATALOG.find((item) => item.id === screen)?.key ?? screen
}