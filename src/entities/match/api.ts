import { SHOWCASE_SEOUL_RENT_POLICY, type Policy } from '@/entities/policy'
import { apiRequest } from '@/shared/api'
import type { MatchRequest, MatchResponse, MatchedPolicy } from './model'

const FALLBACK_POLICIES: Policy[] = [
  SHOWCASE_SEOUL_RENT_POLICY,
  {
    id: 'seoul-edu-001',
    source: 'test',
    name: '청년 어학·자격증 응시료 및 직업교육 수강비 지원',
    target: '만 19~34세 대학생·휴학생 및 미취업 청년',
    min_age: 19,
    max_age: 34,
    region: '전국',
    category: '교육',
    benefit_amount: '연 최대 50만 원',
    payment_method: '실비 환급 / 바우처',
    apply_start: '2026-03-01',
    apply_end: '2026-11-30',
    apply_url: 'https://youth.seoul.go.kr',
    eligible_statuses: ['학생', '취업준비'],
    income_condition: null,
    benefit_type: 'one_time',
    benefit_value: 500000,
    benefit_months: null,
    benefit_is_maximum: true,
    exclusive_with: [],
  },
  {
    id: 'test-002',
    source: 'test',
    name: '청년 구직활동 수당',
    target: '미취업 청년',
    min_age: 18,
    max_age: 34,
    region: '서울',
    category: '일자리',
    benefit_amount: '월 50만 원 (최대 6개월)',
    payment_method: '체크카드 포인트',
    apply_start: '2026-03-01',
    apply_end: '2026-03-31',
    apply_url: 'https://youth.seoul.go.kr',
    eligible_statuses: ['취업준비', '학생'],
    income_condition: null,
    benefit_type: 'monthly',
    benefit_value: 500000,
    benefit_months: 6,
    benefit_is_maximum: false,
    exclusive_with: [],
  },
  {
    id: 'test-005',
    source: 'test',
    name: '청년 문화예술 패스',
    target: '만 19~24세 청년',
    min_age: 19,
    max_age: 24,
    region: '전국',
    category: '복지문화',
    benefit_amount: '연 15만 원',
    payment_method: '문화 바우처',
    apply_start: '2026-02-01',
    apply_end: '2026-11-30',
    apply_url: 'https://youthculturepass.or.kr',
    eligible_statuses: null,
    income_condition: null,
    benefit_type: 'one_time',
    benefit_value: 150000,
    benefit_months: null,
    benefit_is_maximum: false,
    exclusive_with: [],
  },
  {
    id: 'test-006',
    source: 'test',
    name: '청년 도약 적금',
    target: '소득 요건 충족 청년',
    min_age: 19,
    max_age: 34,
    region: '전국',
    category: '금융',
    benefit_amount: '정부 기여금 월 최대 2.4만 원',
    payment_method: '적금 기여금 지급',
    apply_start: null,
    apply_end: null,
    apply_url: 'https://ylaccount.kinfa.or.kr',
    eligible_statuses: null,
    income_condition: '총급여 6,000만 원 이하',
    benefit_type: 'monthly',
    benefit_value: 24000,
    benefit_months: 12,
    benefit_is_maximum: true,
    exclusive_with: [],
  },
  {
    id: 'test-003',
    source: 'test',
    name: '청년 예비창업 패키지 지원금',
    target: '예비 창업 청년',
    min_age: 19,
    max_age: 39,
    region: '전국',
    category: '창업',
    benefit_amount: '최대 1,000만 원',
    payment_method: '사업화 자금 지원',
    apply_start: '2026-04-01',
    apply_end: '2026-05-15',
    apply_url: 'https://www.k-startup.go.kr',
    eligible_statuses: ['창업준비', '취업준비', '학생'],
    income_condition: null,
    benefit_type: 'one_time',
    benefit_value: 10000000,
    benefit_months: null,
    benefit_is_maximum: true,
    exclusive_with: [],
  },
]

export function buildFallbackMatchResponse(req: MatchRequest): MatchResponse {
  const matched: MatchedPolicy[] = FALLBACK_POLICIES.filter((policy) => {
    if (policy.min_age !== null && req.age < policy.min_age) return false
    if (policy.max_age !== null && req.age > policy.max_age) return false
    if (policy.region !== '전국' && policy.region !== req.region) return false
    if (policy.eligible_statuses && !policy.eligible_statuses.includes(req.status)) return false
    return true
  }).map((policy) => {
    const needsCheck = Boolean(policy.income_condition)
    const interestMatch = req.interests.length === 0 || req.interests.includes(policy.category)
    const totalAmount =
      policy.benefit_type === 'monthly' && policy.benefit_value && policy.benefit_months
        ? policy.benefit_value * policy.benefit_months
        : policy.benefit_type === 'one_time'
          ? policy.benefit_value
          : null

    const reason =
      policy.id === 'seoul-rent-2026'
        ? '월세가 60만 원을 넘으면 보증금에 연 4.5%를 곱해 12로 나눈 금액을 월세에 더해요. 만 원 미만은 버리고 90만 원 이하인지 확인해요.'
        : `${req.region} 거주 만 ${req.age}세(${req.status}) 조건에 맞는 ${policy.category} 분야 혜택이에요.`

    return {
      reason,
      reason_source: 'template',
      policy,
      benefit_calc: {
        type: policy.benefit_type,
        amount: policy.benefit_value,
        months: policy.benefit_months,
        total_amount: totalAmount,
        is_maximum: policy.benefit_is_maximum,
        counted_in: needsCheck ? 'potential' : 'confirmed',
        note: null,
      },
      match_status: needsCheck ? 'needs_check' : 'eligible',
      interest_match: interestMatch,
      checks: [
        { item: 'age', result: 'pass', message: '나이 조건 충족' },
        { item: 'region', result: 'pass', message: '지역 조건 충족' },
        { item: 'status', result: 'pass', message: '상태 조건 충족' },
        ...(policy.income_condition
          ? [
              {
                item: 'income',
                result: 'unknown' as const,
                message: `소득·재산 조건 확인 필요: ${policy.income_condition}`,
              },
            ]
          : []),
      ],
      needs_check_reasons: policy.income_condition
        ? [`소득·재산 조건 확인 필요: ${policy.income_condition}`]
        : [],
    }
  })

  matched.sort((a, b) => {
    if (a.interest_match !== b.interest_match) return a.interest_match ? -1 : 1
    if (a.match_status !== b.match_status) return a.match_status === 'eligible' ? -1 : 1
    return 0
  })

  const confirmedItems = matched.filter((m) => m.match_status === 'eligible')
  const confirmedMonthly = confirmedItems.reduce(
    (sum, m) => sum + (m.benefit_calc.type === 'monthly' ? (m.benefit_calc.amount ?? 0) : 0),
    0,
  )
  const confirmedOneTime = confirmedItems.reduce(
    (sum, m) => sum + (m.benefit_calc.type === 'one_time' ? (m.benefit_calc.amount ?? 0) : 0),
    0,
  )
  const confirmedTotal = confirmedItems.reduce(
    (sum, m) => sum + (m.benefit_calc.total_amount ?? 0),
    0,
  )

  const potentialMonthly = matched.reduce(
    (sum, m) => sum + (m.benefit_calc.type === 'monthly' ? (m.benefit_calc.amount ?? 0) : 0),
    0,
  )
  const potentialOneTime = matched.reduce(
    (sum, m) => sum + (m.benefit_calc.type === 'one_time' ? (m.benefit_calc.amount ?? 0) : 0),
    0,
  )
  const potentialTotal = matched.reduce((sum, m) => sum + (m.benefit_calc.total_amount ?? 0), 0)

  return {
    total: matched.length,
    items: matched,
    benefit_summary: {
      confirmed: {
        policy_ids: confirmedItems.map((m) => m.policy.id),
        monthly_sum: confirmedMonthly,
        one_time_sum: confirmedOneTime,
        period_total: confirmedTotal,
      },
      potential: {
        policy_ids: matched.map((m) => m.policy.id),
        monthly_sum: potentialMonthly,
        one_time_sum: potentialOneTime,
        period_total: potentialTotal,
      },
      conflicts: [],
      excluded: [],
      includes_maximum_amounts: matched.some((m) => m.benefit_calc.is_maximum),
      notice: '금액은 정책 데이터에 있는 값만 합산했으며, 실제 수령액은 달라질 수 있습니다.',
    },
    explain_status: 'disabled',
    explain_error: null,
    notice: '추천 결과는 참고용이며, 최종 신청 자격은 신청 링크의 공고문에서 확인해야 합니다.',
  }
}

export async function requestPolicyMatch(
  req: MatchRequest,
): Promise<{ data: MatchResponse; source: 'api' | 'fallback' }> {
  try {
    const data = await apiRequest<MatchResponse>('/api/match', {
      method: 'POST',
      body: JSON.stringify({ ...req, explain: req.explain ?? true }),
    })
    return { data, source: 'api' }
  } catch {
    return { data: buildFallbackMatchResponse(req), source: 'fallback' }
  }
}
