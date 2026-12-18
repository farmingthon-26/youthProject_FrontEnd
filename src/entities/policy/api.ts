import { apiRequest } from '@/shared/api'
import type {
  AskResponse,
  EasyExplanationResponse,
  FaqResponse,
  Policy,
  PolicyCategory,
  PolicyListResponse,
} from './model'

export interface PolicyListQuery {
  q?: string
  category?: PolicyCategory
  region?: string
  age?: number
  page?: number
  size?: number
}

export async function fetchPolicies(query: PolicyListQuery = {}): Promise<PolicyListResponse> {
  const params = new URLSearchParams()
  if (query.q) params.set('q', query.q)
  if (query.category) params.set('category', query.category)
  if (query.region) params.set('region', query.region)
  if (query.age !== undefined) params.set('age', String(query.age))
  if (query.page !== undefined) params.set('page', String(query.page))
  if (query.size !== undefined) params.set('size', String(query.size))

  const qs = params.toString()
  return apiRequest<PolicyListResponse>(`/api/policies${qs ? `?${qs}` : ''}`)
}

export async function fetchPolicyById(policyId: string): Promise<Policy> {
  return apiRequest<Policy>(`/api/policies/${encodeURIComponent(policyId)}`)
}

export async function fetchPolicyEasyExplanation(
  policyId: string,
): Promise<EasyExplanationResponse> {
  return apiRequest<EasyExplanationResponse>(
    `/api/policies/${encodeURIComponent(policyId)}/easy-explanation`,
  )
}

export async function fetchPolicyFaq(policyId: string): Promise<FaqResponse> {
  return apiRequest<FaqResponse>(`/api/policies/${encodeURIComponent(policyId)}/faq`)
}

export async function askPolicyQuestion(
  policyId: string,
  question: string,
): Promise<AskResponse> {
  return apiRequest<AskResponse>(`/api/policies/${encodeURIComponent(policyId)}/ask`, {
    method: 'POST',
    body: JSON.stringify({ question }),
  })
}
