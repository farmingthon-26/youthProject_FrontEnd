import type { BenefitType, HousingCostOut, Policy, PolicyCategory } from '@/entities/policy'
import type { UserStatusValue } from '@/entities/user-profile'

export type MatchStatus = 'eligible' | 'needs_check'
export type CheckResult = 'pass' | 'unknown'
export type CountedIn = 'confirmed' | 'potential' | 'none'
export type ExplainStatus = 'ok' | 'disabled' | 'unavailable' | 'failed'
export type ApplicationState = 'open' | 'always' | 'unknown' | 'upcoming' | 'closed'

export type EducationBasic = 'high_or_below' | 'univ_enrolled' | 'univ_graduated' | 'other'
export type WorkState = 'unemployed' | 'parttime' | 'employed' | 'freelancer'
export type EnrollmentStatus = '재학' | '휴학' | '졸업예정' | '수료' | '졸업' | '중퇴'

export interface MatchRequest {
  age: number
  region: string
  status: UserStatusValue
  interests: PolicyCategory[]
  explain?: boolean
}

export interface RecommendRequest {
  age: number
  region: string
  district?: string
  district_code?: string
  interests: PolicyCategory[]
  education_basic?: EducationBasic
  enrollment_status?: EnrollmentStatus
  work_state?: WorkState
  answers?: Record<string, string[]>
  others?: Record<string, string>
  amounts?: Record<string, number>
  attributes?: Record<string, 'yes' | 'no' | 'unknown'>
  explain?: boolean
  limit?: number
  offset?: number
}

export interface MatchCheck {
  item: string
  result: CheckResult
  message: string
}

export interface BenefitCalc {
  type: BenefitType | null
  amount: number | null
  months: number | null
  total_amount: number | null
  is_maximum: boolean
  counted_in: CountedIn
  note: string | null
}

export interface MatchedPolicy {
  reason: string
  reason_source: string
  policy: Policy
  benefit_calc: BenefitCalc
  match_status: MatchStatus
  interest_match: boolean
  checks: MatchCheck[]
  needs_check_reasons: string[]
  rank?: number
  score?: number
  application_state?: ApplicationState
  days_left?: number | null
  fit_reasons?: string[]
  matched_wants?: string[]
  housing_cost?: HousingCostOut | null
}

export interface ClosedReference extends MatchedPolicy {
  application_state: 'closed'
  reference_only: true
  last_apply_start: string | null
  last_apply_end: string | null
  reference_note: string
}

export interface BenefitTotals {
  policy_ids: string[]
  monthly_sum: number
  one_time_sum: number
  period_total: number | null
}

export interface ExcludedBenefit {
  policy_id: string
  reason: string
}

export interface ConflictGroup {
  policy_ids: string[]
  message: string
}

export interface BenefitCoverage {
  amount_known: number
  amount_unknown: number
  status: 'none' | 'confirmed' | 'partial' | 'unconfirmed'
  message: string | null
}

export interface BenefitSummary {
  confirmed: BenefitTotals
  potential: BenefitTotals
  conflicts: ConflictGroup[]
  excluded: ExcludedBenefit[]
  includes_maximum_amounts: boolean
  notice: string
  coverage?: BenefitCoverage
}

export interface FollowUp {
  kind: 'question' | 'attribute'
  id: string
  label: string
  policy_count: number
}

export interface ProfileResolved {
  education_basic: string | null
  education_levels: string[]
  enrollment_candidates: string[]
  work_state: string | null
  district: string | null
  district_code: string | null
}

export interface RecommendResponse {
  total: number
  upcoming_count: number
  limit: number
  offset: number
  has_more: boolean
  items: MatchedPolicy[]
  closed_reference: ClosedReference[]
  benefit_summary: BenefitSummary
  data_sources: Record<string, number>
  contains_test_data: boolean
  data_notice: string | null
  profile_resolved: ProfileResolved
  remaining_unknown: Record<string, number>
  explain_status: ExplainStatus
  explain_error: string | null
  message: string | null
  notice: string
}

export interface PreviewResponse {
  total_candidates: number
  counts_by_category: Record<string, number>
  highlights: MatchedPolicy[]
  benefit_preview: BenefitSummary
  follow_ups: FollowUp[]
  profile_resolved: ProfileResolved
  remaining_unknown: Record<string, number>
  contains_test_data: boolean
  data_notice: string | null
  notice: string
}

export interface MatchResponse {
  total: number
  items: MatchedPolicy[]
  benefit_summary: BenefitSummary
  explain_status: ExplainStatus
  explain_error: string | null
  notice: string
  closed_reference?: ClosedReference[]
  follow_ups?: FollowUp[]
  contains_test_data?: boolean
  data_notice?: string | null
  profile_resolved?: ProfileResolved
  remaining_unknown?: Record<string, number>
}
