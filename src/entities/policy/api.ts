import { apiRequest } from '@/shared/api'
import type { Policy, PolicyCategory, PolicyListResponse } from './model'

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
