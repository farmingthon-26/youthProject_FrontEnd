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
  reference_only?: boolean
  last_apply_start?: string | null
  last_apply_end?: string | null
  reference_note?: string
}

export interface ClosedReference extends MatchedPolicy {
  application_state: 'closed'
  reference_only: true
  last_apply_start: string | null
  last_apply_end: string | null
  reference_note: string
}

export function isClosedReference(item: MatchedPolicy): item is ClosedReference {
  return item.reference_only === true || item.application_state === 'closed'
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

export interface UnresolvedInput {
  question_id: string
  text: string
  message: string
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
  unresolved_inputs?: UnresolvedInput[]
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
  unresolved_inputs?: UnresolvedInput[]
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
  unresolved_inputs?: UnresolvedInput[]
  contains_test_data?: boolean
  data_notice?: string | null
  profile_resolved?: ProfileResolved
  remaining_unknown?: Record<string, number>
}

export interface FormOption {
  code: string
  label: string
  show_for: PolicyCategory[] | null
}

export interface FormQuestion {
  id: string
  label: string
  type: 'choice' | 'amount'
  select: 'single' | 'multi'
  show_for: PolicyCategory[]
  allow_other: boolean
  allow_unknown: boolean
  deprecated: boolean
  request_field: string
  show_when: Record<string, string[]> | null
  options_by: Record<string, Record<string, string[]>> | null
  unit: string | null
  step: number | null
  max: number | null
  options: FormOption[]
}

export interface FormOptionsResponse {
  categories: PolicyCategory[]
  interest_groups: Array<{ id: string; label: string; categories: PolicyCategory[] }>
  education_basic: {
    label: string
    request_field: string
    allow_other: boolean
    other_field: string
    options: Array<{ code: EducationBasic; label: string }>
    hint: string
  }
  district: { request_fields: string[]; note: string }
  attribute_questions: Array<{ code: string; label: string }>
  regions: string[]
  education_levels: string[]
  enrollment_by_level: Record<string, EnrollmentStatus[]>
  education_hint: string
  other_code: string
  other_max_length: number
  questions: FormQuestion[]
  conflicts: Array<{
    a: { question_id: string; code: string }
    b: { question_id: string; code: string }
  }>
}

export interface HousingSimRequest {
  profile: RecommendRequest
  deposit?: number
  rent?: number
  policy_ids?: string[]
}

export interface HousingSimRule {
  type: 'separate' | 'converted'
  deposit_max: number | null
  rent_max: number | null
  converted_rent_max: number | null
  conversion_rate_pct: number | null
  limit_inclusive: boolean
  truncate_unit?: number | null
  source: 'verified' | 'test'
  notice_url: string | null
  note: string | null
}

export interface HousingSimItem {
  policy_id: string
  name: string
  rule: HousingSimRule
  cost_check: HousingCostOut
  application_state: ApplicationState
  reference_only: boolean
  eligibility: {
    match_status: MatchStatus
    needs_check_reasons: string[]
  }
  verdict:
    | 'cost_exceeds'
    | 'cost_ok_other_unconfirmed'
    | 'cost_ok_pending_notice'
    | 'cost_unknown'
}

export interface HousingSimResponse {
  results: HousingSimItem[]
  no_rule_policies: Array<{ policy_id: string; name?: string | null; message: string }>
  excluded: Array<{ policy_id: string; reason: 'ineligible' | 'expired' }>
  contains_test_data: boolean
  notice: string
}

export interface EvaluateResponse {
  policy_id: string
  excluded: 'ineligible' | 'expired' | null
  reference_only: boolean
  match_status: MatchStatus | null
  application_state: ApplicationState | null
  days_left: number | null
  checks: MatchCheck[]
  needs_check_reasons: string[]
  fit_reasons: string[]
  benefit_calc: BenefitCalc | null
  housing_cost: HousingCostOut | null
  notice: string
}
