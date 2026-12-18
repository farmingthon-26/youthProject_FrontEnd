import type { BenefitType, Policy, PolicyCategory } from '@/entities/policy'
import type { UserStatusValue } from '@/entities/user-profile'

export type MatchStatus = 'eligible' | 'needs_check'
export type CheckResult = 'pass' | 'unknown'
export type CountedIn = 'confirmed' | 'potential' | 'none'
export type ExplainStatus = 'ok' | 'disabled' | 'unavailable' | 'failed'

export interface MatchRequest {
  age: number
  region: string
  status: UserStatusValue
  interests: PolicyCategory[]
  explain?: boolean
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

export interface BenefitSummary {
  confirmed: BenefitTotals
  potential: BenefitTotals
  conflicts: ConflictGroup[]
  excluded: ExcludedBenefit[]
  includes_maximum_amounts: boolean
  notice: string
}

export interface MatchResponse {
  total: number
  items: MatchedPolicy[]
  benefit_summary: BenefitSummary
  explain_status: ExplainStatus
  explain_error: string | null
  notice: string
}
