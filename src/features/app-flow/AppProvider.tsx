import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  buildFallbackMatchResponse,
  requestPolicyMatch,
  type MatchResponse,
  type MatchedPolicy,
} from '@/entities/match'
import {
  CHECKLIST_BY_CATEGORY,
  SHOWCASE_SEOUL_RENT_POLICY,
  type Policy,
} from '@/entities/policy'
import {
  DEFAULT_USER_PROFILE,
  getInterestOption,
  type CategoryConditions,
  type InterestKey,
  type UserProfile,
} from '@/entities/user-profile'
import type { ScreenId } from './model'

const STORAGE_BOOKMARKS_KEY = 'youth26_saved_policy_ids'
const STORAGE_CHECKLIST_KEY = 'youth26_checklist_state'

function loadJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export interface AppContextValue {
  screen: ScreenId
  navigate: (next: ScreenId) => void
  goBack: () => void
  resetAll: () => void
  profile: UserProfile
  updateProfile: (patch: Partial<UserProfile>) => void
  updateCategoryCondition: <K extends keyof CategoryConditions>(
    category: K,
    patch: Partial<CategoryConditions[K]>,
  ) => void
  matchResult: MatchResponse
  matchSource: 'api' | 'fallback'
  isMatching: boolean
  runPolicyMatch: (overrideProfile?: UserProfile) => Promise<MatchResponse>
  selectedPolicyId: string
  selectedMatchedPolicy: MatchedPolicy
  selectPolicy: (policyId: string) => void
  savedPolicyIds: string[]
  isPolicySaved: (policyId: string) => boolean
  toggleSavePolicy: (policyId: string) => void
  getChecklistItems: (policy: Policy) => string[]
  checkedIndicesByPolicy: Record<string, number[]>
  toggleChecklistItem: (policyId: string, index: number) => void
  activeConditionCategory: Exclude<InterestKey, 'all'>
  setActiveConditionCategory: (cat: Exclude<InterestKey, 'all'>) => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [history, setHistory] = useState<ScreenId[]>(['home'])
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE)
  const [activeConditionCategory, setActiveConditionCategory] =
    useState<Exclude<InterestKey, 'all'>>('housing')

  const [matchResult, setMatchResult] = useState<MatchResponse>(() =>
    buildFallbackMatchResponse({
      age: DEFAULT_USER_PROFILE.age,
      region: DEFAULT_USER_PROFILE.sido,
      status: DEFAULT_USER_PROFILE.status,
      interests: getInterestOption(DEFAULT_USER_PROFILE.interest).apiCategories,
    }),
  )
  const [matchSource, setMatchSource] = useState<'api' | 'fallback'>('fallback')
  const [isMatching, setIsMatching] = useState(false)
  const [selectedPolicyId, setSelectedPolicyId] = useState<string>(SHOWCASE_SEOUL_RENT_POLICY.id)

  const [savedPolicyIds, setSavedPolicyIds] = useState<string[]>(() =>
    loadJsonStorage<string[]>(STORAGE_BOOKMARKS_KEY, []),
  )
  const [checkedIndicesByPolicy, setCheckedIndicesByPolicy] = useState<Record<string, number[]>>(
    () =>
      loadJsonStorage<Record<string, number[]>>(STORAGE_CHECKLIST_KEY, {
        [SHOWCASE_SEOUL_RENT_POLICY.id]: [0, 1],
      }),
  )

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_BOOKMARKS_KEY, JSON.stringify(savedPolicyIds))
    } catch {
      // ignore storage errors
    }
  }, [savedPolicyIds])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CHECKLIST_KEY, JSON.stringify(checkedIndicesByPolicy))
    } catch {
      // ignore storage errors
    }
  }, [checkedIndicesByPolicy])

  const screen = history[history.length - 1] ?? 'home'

  const navigate = useCallback((next: ScreenId) => {
    setHistory((prev) => (prev[prev.length - 1] === next ? prev : [...prev, next]))
  }, [])

  const goBack = useCallback(() => {
    setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : ['home']))
  }, [])

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...patch }
      if (patch.interest && patch.interest !== 'all') {
        setActiveConditionCategory(patch.interest)
      }
      return next
    })
  }, [])

  const updateCategoryCondition = useCallback(
    <K extends keyof CategoryConditions>(category: K, patch: Partial<CategoryConditions[K]>) => {
      setProfile((prev) => ({
        ...prev,
        conditions: {
          ...prev.conditions,
          [category]: {
            ...prev.conditions[category],
            ...patch,
          },
        },
      }))
    },
    [],
  )

  const runPolicyMatch = useCallback(
    async (overrideProfile?: UserProfile) => {
      const target = overrideProfile ?? profile
      const option = getInterestOption(target.interest)
      setIsMatching(true)
      try {
        const res = await requestPolicyMatch({
          age: target.age,
          region: target.sido,
          status: target.status,
          interests: option.apiCategories,
          explain: true,
        })
        setMatchResult(res.data)
        setMatchSource(res.source)
        if (res.data.items.length > 0) {
          const preferred =
            target.interest === 'housing'
              ? res.data.items.find((item) => item.policy.category === '주거') ?? res.data.items[0]
              : res.data.items[0]
          setSelectedPolicyId(preferred.policy.id)
        }
        return res.data
      } finally {
        setIsMatching(false)
      }
    },
    [profile],
  )

  const resetAll = useCallback(() => {
    setProfile(DEFAULT_USER_PROFILE)
    setActiveConditionCategory('housing')
    setHistory(['home'])
    setSelectedPolicyId(SHOWCASE_SEOUL_RENT_POLICY.id)
    setMatchResult(
      buildFallbackMatchResponse({
        age: DEFAULT_USER_PROFILE.age,
        region: DEFAULT_USER_PROFILE.sido,
        status: DEFAULT_USER_PROFILE.status,
        interests: getInterestOption(DEFAULT_USER_PROFILE.interest).apiCategories,
      }),
    )
  }, [])

  const selectPolicy = useCallback((policyId: string) => {
    setSelectedPolicyId(policyId)
  }, [])

  const isPolicySaved = useCallback(
    (policyId: string) => savedPolicyIds.includes(policyId),
    [savedPolicyIds],
  )

  const toggleSavePolicy = useCallback((policyId: string) => {
    setSavedPolicyIds((prev) =>
      prev.includes(policyId) ? prev.filter((id) => id !== policyId) : [...prev, policyId],
    )
  }, [])

  const getChecklistItems = useCallback((policy: Policy) => {
    return CHECKLIST_BY_CATEGORY[policy.category] ?? CHECKLIST_BY_CATEGORY.주거
  }, [])

  const toggleChecklistItem = useCallback((policyId: string, index: number) => {
    setCheckedIndicesByPolicy((prev) => {
      const current = prev[policyId] ?? []
      const next = current.includes(index)
        ? current.filter((i) => i !== index)
        : [...current, index]
      return { ...prev, [policyId]: next }
    })
  }, [])

  const selectedMatchedPolicy = useMemo<MatchedPolicy>(() => {
    const found = matchResult.items.find((item) => item.policy.id === selectedPolicyId)
    if (found) return found
    if (matchResult.items[0]) return matchResult.items[0]
    const fallback = buildFallbackMatchResponse({
      age: profile.age,
      region: profile.sido,
      status: profile.status,
      interests: [],
    })
    return fallback.items[0]
  }, [matchResult.items, profile.age, profile.sido, profile.status, selectedPolicyId])

  const value = useMemo<AppContextValue>(
    () => ({
      screen,
      navigate,
      goBack,
      resetAll,
      profile,
      updateProfile,
      updateCategoryCondition,
      matchResult,
      matchSource,
      isMatching,
      runPolicyMatch,
      selectedPolicyId,
      selectedMatchedPolicy,
      selectPolicy,
      savedPolicyIds,
      isPolicySaved,
      toggleSavePolicy,
      getChecklistItems,
      checkedIndicesByPolicy,
      toggleChecklistItem,
      activeConditionCategory,
      setActiveConditionCategory,
    }),
    [
      screen,
      navigate,
      goBack,
      resetAll,
      profile,
      updateProfile,
      updateCategoryCondition,
      matchResult,
      matchSource,
      isMatching,
      runPolicyMatch,
      selectedPolicyId,
      selectedMatchedPolicy,
      selectPolicy,
      savedPolicyIds,
      isPolicySaved,
      toggleSavePolicy,
      getChecklistItems,
      checkedIndicesByPolicy,
      toggleChecklistItem,
      activeConditionCategory,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useAppState(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) {
    throw new Error('useAppState must be used within AppProvider')
  }
  return ctx
}
