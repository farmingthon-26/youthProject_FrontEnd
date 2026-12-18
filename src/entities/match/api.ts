import { SHOWCASE_SEOUL_RENT_POLICY, type Policy, type PolicyCategory } from '@/entities/policy'
import {
  EXTRA_TOPIC_OPTIONS,
  getApiCategoriesForTopics,
  getDistrictCode,
  getInterestOption,
  type EducationLevel,
  type UserProfile,
} from '@/entities/user-profile'
import { apiRequest } from '@/shared/api'
import type {
  EducationBasic,
  EnrollmentStatus,
  EvaluateResponse,
  FormOptionsResponse,
  HousingSimResponse,
  MatchRequest,
  MatchResponse,
  MatchedPolicy,
  PreviewResponse,
  RecommendRequest,
  RecommendResponse,
} from './model'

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

const EDUCATION_BASIC_MAP: Record<EducationLevel, EducationBasic> = {
  '고졸 이하': 'high_or_below',
  '대학교 재학': 'univ_enrolled',
  '대학교 졸업': 'univ_graduated',
  기타: 'other',
}

const ALLOWED_ENROLLMENT_BY_BASIC: Record<EducationBasic, EnrollmentStatus[]> = {
  high_or_below: ['재학', '졸업예정', '졸업', '중퇴'],
  univ_enrolled: ['재학', '휴학', '졸업예정'],
  univ_graduated: ['졸업'],
  other: ['재학', '휴학', '졸업예정', '수료', '졸업', '중퇴'],
}

function mapEnrollmentStatus(
  profile: UserProfile,
  educationBasic: EducationBasic,
): EnrollmentStatus | undefined {
  const { studyStatus, graduation } = profile.extras
  let mapped: EnrollmentStatus | undefined

  if (studyStatus === 'enrolled') mapped = '재학'
  else if (studyStatus === 'leave') mapped = '휴학'
  else if (studyStatus === 'graduated') mapped = '졸업'
  else if (graduation === 'enrolled') mapped = '재학'
  else if (graduation === 'expected') mapped = '졸업예정'
  else if (graduation === 'graduated') mapped = '졸업'

  if (!mapped) return undefined
  return ALLOWED_ENROLLMENT_BY_BASIC[educationBasic].includes(mapped) ? mapped : undefined
}

export function buildRecommendRequestFromProfile(
  profile: UserProfile,
  options: {
    includeExtras?: boolean
    forceHousingAmounts?: boolean
    attributeKeys?: string[]
  } = {},
): RecommendRequest {
  const includeExtras = options.includeExtras ?? true
  const educationBasic = EDUCATION_BASIC_MAP[profile.education]

  let interests: PolicyCategory[]
  if (!includeExtras) {
    interests = getInterestOption(profile.interest).apiCategories
  } else if (
    profile.extras.topics.length === 0 ||
    profile.extras.topics.length === EXTRA_TOPIC_OPTIONS.length
  ) {
    interests = []
  } else {
    interests = getApiCategoriesForTopics(profile.extras.topics)
    if (profile.interest === 'startup' && !interests.includes('참여기반')) {
      interests = [...interests, '참여기반']
    }
  }

  const districtCode = getDistrictCode(profile.sido, profile.sigungu)

  const req: RecommendRequest = {
    age: profile.age,
    region: profile.sido,
    district: profile.sigungu || undefined,
    district_code: districtCode,
    interests,
    education_basic: educationBasic,
    explain: false,
    limit: 10,
    offset: 0,
  }

  const others: Record<string, string> = {}
  if (educationBasic === 'other') {
    const eduNote = profile.educationOtherNote.trim().slice(0, 50)
    if (eduNote) {
      others.education_basic = eduNote
    }
  }

  if (!includeExtras) {
    if (Object.keys(others).length > 0) req.others = others
    return req
  }

  const enrollmentStatus = mapEnrollmentStatus(profile, educationBasic)
  if (enrollmentStatus) {
    req.enrollment_status = enrollmentStatus
  }

  const answers: Record<string, string[]> = {}
  const amounts: Record<string, number> = {}
  const attributes: Record<string, 'yes' | 'no' | 'unknown'> = {}

  const { extras } = profile

  if (extras.housingType) {
    const housingMap = {
      independent_plan: 'independent_plan',
      monthly: 'monthly_rent',
      jeonse: 'jeonse',
      family: 'with_family',
    } as const
    answers.housing_situation = [housingMap[extras.housingType]]
  }

  if (extras.isHomeless) {
    answers.housing_extra = ['homeless']
  }

  if (extras.topics.includes('housing') && (extras.housingCostTouched || options.forceHousingAmounts)) {
    const depositWon = Math.max(0, Math.round(profile.conditions.housing.depositMan * 10_000))
    const rentWon = Math.max(0, Math.round(profile.conditions.housing.monthlyRentMan * 10_000))

    if (extras.housingType !== 'family') {
      amounts.housing_deposit = depositWon
    }
    if (extras.housingType !== 'family' && extras.housingType !== 'jeonse') {
      amounts.housing_rent = rentWon
    }
  }

  if (extras.workType === 'none') {
    req.work_state = 'unemployed'
  } else if (extras.workType === 'parttime') {
    req.work_state = 'parttime'
  } else if (extras.workType === 'fulltime') {
    req.work_state = 'employed'
  } else if (extras.workType === 'freelancer') {
    req.work_state = 'freelancer'
  } else if (extras.workType === 'other') {
    answers.work_state = ['other']
    const note = extras.workTypeNote.trim().slice(0, 50)
    if (note) {
      others.work_state = note
    }
  }

  if (extras.incomeBracket) {
    const incomeMap = {
      under_100: 'lt100',
      '100_to_200': '100_200',
      over_200: 'gte200',
      unknown: 'unknown',
    } as const
    answers.monthly_income = [incomeMap[extras.incomeBracket]]
  }

  if (extras.welfareNeed) {
    const targetKeys =
      options.attributeKeys && options.attributeKeys.length > 0 ? options.attributeKeys : ['sme']
    const val = extras.welfareNeed === 'applicable' ? 'yes' : 'unknown'
    for (const key of targetKeys) {
      attributes[key] = val
    }
  }

  if (extras.startupStatus) {
    const startupMap = {
      preparing: 'prospective',
      running: 'operating',
      closed: 'closed',
    } as const
    answers.startup_status = [startupMap[extras.startupStatus]]

    if (extras.startupStatus !== 'preparing' && extras.startupPeriod) {
      const periodMap = {
        under_1y: 'lt1',
        '1_to_3y': '1_3',
        over_3y: 'gte3',
      } as const
      answers.business_age = [periodMap[extras.startupPeriod]]
    }
  }

  if (Object.keys(answers).length > 0) req.answers = answers
  if (Object.keys(others).length > 0) req.others = others
  if (Object.keys(amounts).length > 0) req.amounts = amounts
  if (Object.keys(attributes).length > 0) req.attributes = attributes

  return req
}

function previewToMatchResponse(preview: PreviewResponse): MatchResponse {
  return {
    total: preview.total_candidates,
    items: preview.highlights,
    benefit_summary: preview.benefit_preview,
    explain_status: 'disabled',
    explain_error: null,
    notice: preview.notice,
    follow_ups: preview.follow_ups,
    unresolved_inputs: preview.unresolved_inputs,
    contains_test_data: preview.contains_test_data,
    data_notice: preview.data_notice,
    profile_resolved: preview.profile_resolved,
    remaining_unknown: preview.remaining_unknown,
  }
}

function recommendToMatchResponse(recommend: RecommendResponse): MatchResponse {
  return {
    total: recommend.total,
    items: recommend.items,
    benefit_summary: recommend.benefit_summary,
    explain_status: recommend.explain_status,
    explain_error: recommend.explain_error,
    notice: recommend.notice,
    closed_reference: recommend.closed_reference,
    unresolved_inputs: recommend.unresolved_inputs,
    contains_test_data: recommend.contains_test_data,
    data_notice: recommend.data_notice,
    profile_resolved: recommend.profile_resolved,
    remaining_unknown: recommend.remaining_unknown,
  }
}

export async function fetchFormOptions(): Promise<FormOptionsResponse> {
  return apiRequest<FormOptionsResponse>('/api/form-options')
}

export async function simulateHousingCost(
  profile: UserProfile,
  options: { depositWon?: number; rentWon?: number; policyIds?: string[] } = {},
): Promise<HousingSimResponse> {
  const req = buildRecommendRequestFromProfile(profile, {
    includeExtras: true,
    forceHousingAmounts: true,
  })
  return apiRequest<HousingSimResponse>('/api/simulate/housing', {
    method: 'POST',
    body: JSON.stringify({
      profile: req,
      ...(options.depositWon !== undefined ? { deposit: options.depositWon } : {}),
      ...(options.rentWon !== undefined ? { rent: options.rentWon } : {}),
      ...(options.policyIds ? { policy_ids: options.policyIds } : {}),
    }),
  })
}

export async function evaluatePolicyById(
  policyId: string,
  profile: UserProfile,
): Promise<EvaluateResponse> {
  const req = buildRecommendRequestFromProfile(profile, { includeExtras: true })
  return apiRequest<EvaluateResponse>(`/api/policies/${encodeURIComponent(policyId)}/evaluate`, {
    method: 'POST',
    body: JSON.stringify(req),
  })
}

export async function requestPolicyPreview(
  profile: UserProfile,
): Promise<{ data: MatchResponse; source: 'api' | 'fallback' }> {
  const req = buildRecommendRequestFromProfile(profile, { includeExtras: false })
  try {
    const preview = await apiRequest<PreviewResponse>('/api/preview', {
      method: 'POST',
      body: JSON.stringify(req),
    })
    return { data: previewToMatchResponse(preview), source: 'api' }
  } catch {
    return {
      data: buildFallbackMatchResponse({
        age: profile.age,
        region: profile.sido,
        status: profile.status,
        interests: req.interests,
      }),
      source: 'fallback',
    }
  }
}

export async function requestPolicyRecommend(
  profile: UserProfile,
  options: { attributeKeys?: string[] } = {},
): Promise<{ data: MatchResponse; source: 'api' | 'fallback' }> {
  const req = buildRecommendRequestFromProfile(profile, {
    includeExtras: true,
    attributeKeys: options.attributeKeys,
  })
  try {
    const recommend = await apiRequest<RecommendResponse>('/api/recommend', {
      method: 'POST',
      body: JSON.stringify(req),
    })
    return { data: recommendToMatchResponse(recommend), source: 'api' }
  } catch {
    return {
      data: buildFallbackMatchResponse({
        age: profile.age,
        region: profile.sido,
        status: profile.status,
        interests: req.interests,
      }),
      source: 'fallback',
    }
  }
}
