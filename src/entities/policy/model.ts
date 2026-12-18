import type { UserStatusValue } from '@/entities/user-profile'

export type PolicySource = 'test' | 'public_api'

export type PolicyCategory = '일자리' | '주거' | '교육' | '금융' | '복지문화' | '창업'

export type BenefitType = 'monthly' | 'one_time'

export interface Policy {
  id: string
  source: PolicySource
  name: string
  target: string
  min_age: number | null
  max_age: number | null
  region: string
  category: PolicyCategory
  benefit_amount: string
  payment_method: string
  apply_start: string | null
  apply_end: string | null
  apply_url: string
  eligible_statuses: UserStatusValue[] | null
  income_condition: string | null
  benefit_type: BenefitType | null
  benefit_value: number | null
  benefit_months: number | null
  benefit_is_maximum: boolean
  exclusive_with: string[] | null
}

export interface PolicyListResponse {
  total: number
  page: number
  size: number
  items: Policy[]
}

export interface HousingEvaluation {
  depositMan: number
  monthlyRentMan: number
  depositPassed: boolean
  convertedDepositRentMan: number
  totalHousingCostMan: number
  maxAllowedRentMan: number
  rentPassed: boolean
  excessRentMan: number
  isEligible: boolean
}

export const SEOUL_RENT_POLICY_RULES = {
  maxDepositMan: 8000,
  directRentCapMan: 60,
  convertedTotalCapMan: 90,
  conversionRate: 0.045,
  maxMonthlySupportMan: 20,
  maxMonths: 12,
  maxTotalSupportMan: 240,
} as const

export function evaluateSeoulRentRule(
  depositMan: number,
  monthlyRentMan: number,
): HousingEvaluation {
  const depositPassed = depositMan <= SEOUL_RENT_POLICY_RULES.maxDepositMan
  const convertedDepositRentMan = Math.floor(
    (depositMan * SEOUL_RENT_POLICY_RULES.conversionRate) / 12,
  )
  const totalHousingCostMan = monthlyRentMan + convertedDepositRentMan
  const maxAllowedRentMan = Math.max(
    SEOUL_RENT_POLICY_RULES.directRentCapMan,
    SEOUL_RENT_POLICY_RULES.convertedTotalCapMan - convertedDepositRentMan,
  )

  const rentPassed =
    monthlyRentMan <= SEOUL_RENT_POLICY_RULES.directRentCapMan ||
    totalHousingCostMan <= SEOUL_RENT_POLICY_RULES.convertedTotalCapMan

  const excessRentMan = rentPassed ? 0 : monthlyRentMan - maxAllowedRentMan

  return {
    depositMan,
    monthlyRentMan,
    depositPassed,
    convertedDepositRentMan,
    totalHousingCostMan,
    maxAllowedRentMan,
    rentPassed,
    excessRentMan,
    isEligible: depositPassed && rentPassed,
  }
}

export interface CardNewsItem {
  id: string
  number: string
  slides: string
  title: string
  highlightAmount: string
  categoryKey: 'housing' | 'job' | 'education' | 'finance' | 'startup'
  policyId: string
}

export const FEATURED_CARD_NEWS: CardNewsItem[] = [
  {
    id: 'news-01',
    number: '01',
    slides: '5장',
    title: '휴학생·단기알바도\n토익 응시료 받을까?',
    highlightAmount: '연 최대 10만 원',
    categoryKey: 'education',
    policyId: 'seoul-edu-001',
  },
  {
    id: 'news-02',
    number: '02',
    slides: '5장',
    title: '국토부 vs 서울시 월세,\n내 조건엔 뭐가 유리할까?',
    highlightAmount: '연 최대 240만 원',
    categoryKey: 'housing',
    policyId: 'seoul-rent-2026',
  },
  {
    id: 'news-03',
    number: '03',
    slides: '4장',
    title: '취업 준비하면서\n매월 50만 원 받는 법',
    highlightAmount: '최대 300만 원',
    categoryKey: 'job',
    policyId: 'test-002',
  },
  {
    id: 'news-04',
    number: '04',
    slides: '4장',
    title: '월 50만 원 넣으면\n정부가 얼마나 보태줄까?',
    highlightAmount: '연 최대 28.8만 원',
    categoryKey: 'finance',
    policyId: 'test-006',
  },
  {
    id: 'news-05',
    number: '05',
    slides: '5장',
    title: '아이디어만 있어도\n사업화 자금 받을 수 있을까?',
    highlightAmount: '최대 1,000만 원',
    categoryKey: 'startup',
    policyId: 'test-003',
  },
]

export const CHECKLIST_BY_CATEGORY: Record<PolicyCategory, string[]> = {
  주거: [
    '임대차계약서 사본',
    '월세 이체 내역',
    '가족관계증명서',
    '해당 연도 공고와 신청 기간 확인',
  ],
  일자리: [
    '졸업증명서 또는 재학·휴학 증명서',
    '구직등록확인증 (워크넷)',
    '주민등록등본',
    '해당 연도 공고와 신청 기간 확인',
  ],
  교육: [
    '재학·휴학 증명서 또는 응시 확인서',
    '결제 영수증 사본',
    '본인 명의 통장 사본',
    '해당 연도 공고와 신청 기간 확인',
  ],
  금융: [
    '소득금액증명원 또는 급여명세서',
    '주민등록등본',
    '신분증 및 본인 명의 계좌',
    '해당 연도 공고와 신청 기간 확인',
  ],
  복지문화: [
    '주민등록등본',
    '본인 확인 신분증',
    '전용 바우처/카드 발급 준비',
    '해당 연도 공고와 신청 기간 확인',
  ],
  창업: [
    '사업계획서 초안',
    '주민등록등본',
    '사실증명(사업자등록 여부 확인)',
    '해당 연도 공고와 신청 기간 확인',
  ],
}

export const SHOWCASE_SEOUL_RENT_POLICY: Policy = {
  id: 'seoul-rent-2026',
  source: 'test',
  name: '서울시 청년월세지원',
  target: '서울 거주 무주택 청년 1인 가구',
  min_age: 19,
  max_age: 39,
  region: '서울',
  category: '주거',
  benefit_amount: '월 최대 20만 원 · 최대 12개월',
  payment_method: '현금 계좌 입금',
  apply_start: '2026-06-01',
  apply_end: '2026-06-30',
  apply_url: 'https://housing.seoul.go.kr',
  eligible_statuses: null,
  income_condition: '기준 중위소득 150% 이하 (소득·재산 추가 확인)',
  benefit_type: 'monthly',
  benefit_value: 200000,
  benefit_months: 12,
  benefit_is_maximum: true,
  exclusive_with: ['test-008'],
}
