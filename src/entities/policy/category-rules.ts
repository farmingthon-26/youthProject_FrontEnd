import type { InterestKey, UserProfile } from '@/entities/user-profile'
import type { PolicyCategory } from './model'

export type SimCategory = Exclude<InterestKey, 'all' | 'housing'>
export type RuleTone = 'pass' | 'fail' | 'check'

export interface RuleRow {
  label: string
  status: string
  tone: RuleTone
}

export interface CategoryEvaluation {
  isEligible: boolean
  rows: RuleRow[]
  simValue: number
  supportWon: number
  maxSupportWon: number
  thresholdValue: number
  supportText: string
  isMaxed: boolean
}

export interface CategorySimConfig {
  headerTitle: string
  resultTitle: string
  primaryPolicyCategory: PolicyCategory
  fallbackPolicyId: string
  policyName: string
  policyBenefit: string
  simField: 'simMonths' | 'expenseMan' | 'monthlyDepositMan' | 'requestedFundMan'
  stepperLabel: string
  unitLabel: string
  min: number
  max: number
  step: number
  formatValue: (value: number) => string
  simLead: string
  simNote: string
  footnote: string
}

const MAN = 10_000

function row(label: string, status: string, tone: RuleTone): RuleRow {
  return { label, status, tone }
}

export function isSimCategory(key: InterestKey): key is SimCategory {
  return key === 'job' || key === 'education' || key === 'finance' || key === 'startup'
}

export const CATEGORY_SIM: Record<SimCategory, CategorySimConfig> = {
  job: {
    headerTitle: '구직활동 시뮬레이션',
    resultTitle: '내 일자리 혜택',
    primaryPolicyCategory: '일자리',
    fallbackPolicyId: 'test-002',
    policyName: '청년 구직활동 수당',
    policyBenefit: '월 50만 원 (최대 6개월)',
    simField: 'simMonths',
    stepperLabel: '수당 받는 기간 · 1개월씩',
    unitLabel: '개월',
    min: 1,
    max: 6,
    step: 1,
    formatValue: (v) => `${v}개월`,
    simLead: '월 50만 원씩 받는다면',
    simNote: '구직활동 수당은 최대 6개월까지 지급돼요. 매월 구직활동 인정 여부에 따라 달라질 수 있어요.',
    footnote: '청년 구직활동 수당 · 가상 예시 기준',
  },
  education: {
    headerTitle: '교육비 시뮬레이션',
    resultTitle: '내 교육 혜택',
    primaryPolicyCategory: '교육',
    fallbackPolicyId: 'seoul-edu-001',
    policyName: '청년 어학·자격증 응시료 및 직업교육 수강비 지원',
    policyBenefit: '연 최대 50만 원 (실비 환급)',
    simField: 'expenseMan',
    stepperLabel: '내가 쓴 교육비 · 5만 원씩',
    unitLabel: '만 원',
    min: 0,
    max: 100,
    step: 5,
    formatValue: (v) => `${v.toLocaleString('ko-KR')}만 원`,
    simLead: '실제로 낸 비용을 넣어 보면',
    simNote: '실비 환급 방식이라 낸 금액까지만, 항목별 상한을 넘지 않는 범위에서 돌려받아요.',
    footnote: '청년 어학·자격증 응시료 및 직업교육 수강비 지원 · 가상 예시 기준',
  },
  finance: {
    headerTitle: '적금 시뮬레이션',
    resultTitle: '내 금융·복지 혜택',
    primaryPolicyCategory: '금융',
    fallbackPolicyId: 'test-006',
    policyName: '청년 도약 적금',
    policyBenefit: '정부 기여금 월 최대 2.4만 원',
    simField: 'monthlyDepositMan',
    stepperLabel: '월 납입액 · 5만 원씩',
    unitLabel: '만 원',
    min: 10,
    max: 70,
    step: 5,
    formatValue: (v) => `${v.toLocaleString('ko-KR')}만 원`,
    simLead: '매달 이만큼 넣으면',
    simNote: '정부 기여금은 월 납입액에 비례하고, 월 최대 2.4만 원까지만 붙어요.',
    footnote: '청년 도약 적금 · 12개월 기준 가상 예시',
  },
  startup: {
    headerTitle: '사업화 자금 시뮬레이션',
    resultTitle: '내 창업·참여 혜택',
    primaryPolicyCategory: '창업',
    fallbackPolicyId: 'test-003',
    policyName: '청년 예비창업 패키지 지원금',
    policyBenefit: '최대 1,000만 원 (사업화 자금)',
    simField: 'requestedFundMan',
    stepperLabel: '필요한 사업화 자금 · 100만 원씩',
    unitLabel: '만 원',
    min: 100,
    max: 1500,
    step: 100,
    formatValue: (v) => `${v.toLocaleString('ko-KR')}만 원`,
    simLead: '사업계획서에 쓸 금액이',
    simNote: '창업 단계별 지원 상한 안에서 선정된 금액만큼 받아요. 심사 결과에 따라 달라질 수 있어요.',
    footnote: '청년 예비창업 패키지 · 가상 예시 기준',
  },
}

export function getSimValue(profile: UserProfile, category: SimCategory): number {
  const cond = profile.conditions[category] as unknown as Record<string, number>
  return cond[CATEGORY_SIM[category].simField]
}

const STARTUP_CAP_MAN = { idea: 500, pre_founder: 1000, under_3y: 1000 } as const
const EDU_CAP_MAN = { certificate: 10, tuition: 50, bootcamp: 50 } as const
const FINANCE_CONTRIBUTION_RATE = 0.0343
const FINANCE_CONTRIBUTION_CAP_WON = 24_000
const FINANCE_MONTHS = 12
const JOB_MONTHLY_WON = 50 * MAN

export function evaluateCategory(category: SimCategory, profile: UserProfile): CategoryEvaluation {
  const simValue = getSimValue(profile, category)
  const { age, status } = profile

  if (category === 'job') {
    const cond = profile.conditions.job
    const rows = [
      age >= 18 && age <= 34
        ? row('나이 (만 18~34세)', '충족', 'pass')
        : row('나이 (만 18~34세)', '대상 아님', 'fail'),
      status === '취업준비' || status === '학생'
        ? row('미취업 상태', '충족', 'pass')
        : row('미취업 상태', '재직 중이면 어려워요', 'fail'),
      row(
        '구직 기간',
        cond.seekingPeriod === 'over_1y' ? '1년 이상 · 우선 검토' : '확인 완료',
        'pass',
      ),
      row('소득·재산 요건', '추가 확인', 'check'),
    ]
    const maxSupportWon = JOB_MONTHLY_WON * CATEGORY_SIM.job.max
    return {
      isEligible: !rows.some((r) => r.tone === 'fail'),
      rows,
      simValue,
      supportWon: JOB_MONTHLY_WON * simValue,
      maxSupportWon,
      thresholdValue: CATEGORY_SIM.job.max,
      supportText: `월 50만 원 × ${simValue}개월`,
      isMaxed: simValue >= CATEGORY_SIM.job.max,
    }
  }

  if (category === 'education') {
    const cond = profile.conditions.education
    const capMan = EDU_CAP_MAN[cond.targetGoal]
    const rows = [
      age >= 19 && age <= 34
        ? row('나이 (만 19~34세)', '충족', 'pass')
        : row('나이 (만 19~34세)', '대상 아님', 'fail'),
      status === '학생' || status === '취업준비'
        ? row('대학생·미취업 청년', '충족', 'pass')
        : row('대학생·미취업 청년', '재직 중이면 어려워요', 'fail'),
      row('지원 항목 한도', `최대 ${capMan}만 원`, 'pass'),
    ]
    const supportMan = Math.min(simValue, capMan)
    return {
      isEligible: !rows.some((r) => r.tone === 'fail'),
      rows,
      simValue,
      supportWon: supportMan * MAN,
      maxSupportWon: capMan * MAN,
      thresholdValue: capMan,
      supportText: `낸 비용 ${simValue}만 원 중 ${supportMan}만 원 환급`,
      isMaxed: simValue >= capMan,
    }
  }

  if (category === 'finance') {
    const cond = profile.conditions.finance
    const rows = [
      age >= 19 && age <= 34
        ? row('나이 (만 19~34세)', '충족', 'pass')
        : row('나이 (만 19~34세)', '대상 아님', 'fail'),
      cond.incomeBracket === 'over_150'
        ? row('소득 구간', '추가 확인', 'check')
        : row('소득 구간', '충족', 'pass'),
      row('가입 가능 시기', '상시', 'pass'),
    ]
    const monthlyWon = Math.min(
      FINANCE_CONTRIBUTION_CAP_WON,
      Math.round(simValue * MAN * FINANCE_CONTRIBUTION_RATE),
    )
    return {
      isEligible: !rows.some((r) => r.tone === 'fail'),
      rows,
      simValue,
      supportWon: monthlyWon * FINANCE_MONTHS,
      maxSupportWon: FINANCE_CONTRIBUTION_CAP_WON * FINANCE_MONTHS,
      thresholdValue: Math.ceil(FINANCE_CONTRIBUTION_CAP_WON / FINANCE_CONTRIBUTION_RATE / MAN),
      supportText: `기여금 월 ${monthlyWon.toLocaleString('ko-KR')}원 × ${FINANCE_MONTHS}개월`,
      isMaxed: monthlyWon >= FINANCE_CONTRIBUTION_CAP_WON,
    }
  }

  const cond = profile.conditions.startup
  const capMan = STARTUP_CAP_MAN[cond.stage]
  const rows = [
    age >= 19 && age <= 39
      ? row('나이 (만 19~39세)', '충족', 'pass')
      : row('나이 (만 19~39세)', '대상 아님', 'fail'),
    cond.stage === 'idea'
      ? row('창업 단계', '사업계획서 보완 필요', 'check')
      : row('창업 단계', cond.stage === 'pre_founder' ? '예비 창업자' : '초기 창업 기업', 'pass'),
    cond.needsWorkspace
      ? row('공간 지원', '입주 공간 연계 가능', 'pass')
      : row('공간 지원', '필요 없음', 'pass'),
  ]
  const supportMan = Math.min(simValue, capMan)
  return {
    isEligible: !rows.some((r) => r.tone === 'fail'),
    rows,
    simValue,
    supportWon: supportMan * MAN,
    maxSupportWon: capMan * MAN,
    thresholdValue: capMan,
    supportText: `단계별 상한 ${capMan.toLocaleString('ko-KR')}만 원 안에서 지원`,
    isMaxed: simValue >= capMan,
  }
}
