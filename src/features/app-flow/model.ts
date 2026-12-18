export type ScreenId =
  | 'home'
  | 'interest'
  | 'age'
  | 'region'
  | 'status'
  | 'preview-housing'
  | 'preview-all'
  | 'preview-category'
  | 'condition-step-1'
  | 'condition-step-2'
  | 'housing-result'
  | 'rent-simulation'
  | 'policy-detail'
  | 'checklist'
  | 'saved'

export interface ScreenMeta {
  id: ScreenId
  label: string
}

export const SCREEN_CATALOG: ScreenMeta[] = [
  { id: 'home', label: '01 홈' },
  { id: 'interest', label: '02 관심 분야' },
  { id: 'age', label: '03 나이' },
  { id: 'region', label: '04 거주지' },
  { id: 'status', label: '05 현재 상태' },
  { id: 'preview-housing', label: '06-1 주거 혜택 미리보기' },
  { id: 'preview-all', label: '06-2 전체 혜택 미리보기' },
  { id: 'preview-category', label: '06-3 분야별 미리보기' },
  { id: 'condition-step-1', label: '07 추가 조건 (1단계)' },
  { id: 'condition-step-2', label: '08 추가 조건 (상세)' },
  { id: 'housing-result', label: '09 내 주거 혜택 판정' },
  { id: 'rent-simulation', label: '10 월세 시뮬레이션' },
  { id: 'policy-detail', label: '11 정책 상세' },
  { id: 'checklist', label: '12 준비 체크리스트' },
  { id: 'saved', label: '13 저장한 혜택' },
]
