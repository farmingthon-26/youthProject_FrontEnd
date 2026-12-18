import { createContext, useContext } from 'react'
import type { FormOptionsResponse, MatchResponse, MatchedPolicy } from '@/entities/match'
import type { Policy, SimCategory } from '@/entities/policy'
import type { CategoryConditions, ExtraConditions, InterestKey, UserProfile } from '@/entities/user-profile'
import type { ScreenId } from './model'

export interface AppContextValue {
  screen: ScreenId
  navigate: (next: ScreenId) => void
  goBack: () => void
  resetAll: () => void
  formOptions: FormOptionsResponse | null
  profile: UserProfile
  updateProfile: (patch: Partial<UserProfile>) => void
  updateCategoryCondition: <K extends keyof CategoryConditions>(
    category: K,
    patch: Partial<CategoryConditions[K]>,
  ) => void
  matchResult: MatchResponse
  matchSource: 'api' | 'fallback'
  isMatching: boolean
  runPolicyPreview: (overrideProfile?: UserProfile) => Promise<MatchResponse>
  runPolicyMatch: (overrideProfile?: UserProfile) => Promise<MatchResponse>
  selectedPolicyId: string
  selectedMatchedPolicy: MatchedPolicy
  selectPolicy: (policyId: string) => void
  updateExtras: (patch: Partial<ExtraConditions>) => void
  getChecklistItems: (policy: Policy) => string[]
  checkedIndicesByPolicy: Record<string, number[]>
  toggleChecklistItem: (policyId: string, index: number) => void
  activeConditionCategory: Exclude<InterestKey, 'all'>
  setActiveConditionCategory: (cat: Exclude<InterestKey, 'all'>) => void
  setSimulationValue: (category: SimCategory, value: number) => void
  jumpTo: (next: ScreenId, category?: Exclude<InterestKey, 'all'>) => void
}

export const AppContext = createContext<AppContextValue | null>(null)

export function useAppState(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) {
    throw new Error('useAppState must be used within AppProvider')
  }
  return ctx
}
