import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  buildFallbackMatchResponse,
  fetchFormOptions,
  requestPolicyPreview,
  requestPolicyRecommend,
  type FormOptionsResponse,
  type MatchResponse,
  type MatchedPolicy,
} from '@/entities/match'
import {
  CATEGORY_SIM,
  CHECKLIST_BY_CATEGORY,
  SHOWCASE_SEOUL_RENT_POLICY,
  type Policy,
  type SimCategory,
} from '@/entities/policy'
import {
  DEFAULT_USER_PROFILE,
  getInterestOption,
  getApiCategoriesForTopics,
  topicsForInterest,
  type CategoryConditions,
  type ExtraConditions,
  type InterestKey,
  type UserProfile,
} from '@/entities/user-profile'
import { AppContext, type AppContextValue } from './context'
import type { ScreenId } from './model'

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

export function AppProvider({ children }: { children: ReactNode }) {
  const [history, setHistory] = useState<ScreenId[]>(['home'])
  const [formOptions, setFormOptions] = useState<FormOptionsResponse | null>(null)
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE)
  const [activeConditionCategory, setActiveConditionCategory] =
    useState<Exclude<InterestKey, 'all'>>('housing')

  useEffect(() => {
    let active = true
    fetchFormOptions()
      .then((data) => {
        if (active) setFormOptions(data)
      })
      .catch(() => {
        // fallback to built-in form options when backend is offline
      })
    return () => {
      active = false
    }
  }, [])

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

  const [checkedIndicesByPolicy, setCheckedIndicesByPolicy] = useState<Record<string, number[]>>(
    () =>
      loadJsonStorage<Record<string, number[]>>(STORAGE_CHECKLIST_KEY, {
        [SHOWCASE_SEOUL_RENT_POLICY.id]: [0, 1],
      }),
  )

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
      if (patch.interest && patch.interest !== prev.interest) {
        next.extras = { ...prev.extras, topics: topicsForInterest(patch.interest) }
      }
      if (patch.education && patch.education !== prev.education) {
        next.extras = {
          ...(next.extras ?? prev.extras),
          graduation: null,
          studyStatus: null,
        }
        if (patch.education !== '기타') {
          next.educationOtherNote = ''
        }
      }
      return next
    })
    if (patch.interest && patch.interest !== 'all') {
      setActiveConditionCategory(patch.interest)
    }
  }, [])

  const updateExtras = useCallback((patch: Partial<ExtraConditions>) => {
    setProfile((prev) => ({ ...prev, extras: { ...prev.extras, ...patch } }))
  }, [])

  const jumpTo = useCallback((next: ScreenId, category?: Exclude<InterestKey, 'all'>) => {
    if (category) {
      setActiveConditionCategory(category)
      setProfile((prev) =>
        prev.interest === 'all'
          ? prev
          : {
              ...prev,
              interest: category,
              extras: { ...prev.extras, topics: topicsForInterest(category) },
            },
      )
    }
    setHistory((prev) => (prev[prev.length - 1] === next ? prev : [...prev, next]))
  }, [])

  const setSimulationValue = useCallback((category: SimCategory, value: number) => {
    const field = CATEGORY_SIM[category].simField
    setProfile((prev) => ({
      ...prev,
      conditions: {
        ...prev.conditions,
        [category]: { ...prev.conditions[category], [field]: value },
      },
    }))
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

  const runPolicyPreview = useCallback(
    async (overrideProfile?: UserProfile) => {
      const target = overrideProfile ?? profile
      const interests = getInterestOption(target.interest).apiCategories
      setIsMatching(true)
      try {
        const res = await requestPolicyPreview(target)
        setMatchResult(res.data)
        setMatchSource(res.source)
        if (res.data.items.length > 0) {
          const preferred =
            res.data.items.find((item) => interests.includes(item.policy.category)) ??
            res.data.items[0]
          setSelectedPolicyId(preferred.policy.id)
        }
        return res.data
      } finally {
        setIsMatching(false)
      }
    },
    [profile],
  )

  const runPolicyMatch = useCallback(
    async (overrideProfile?: UserProfile) => {
      const target = overrideProfile ?? profile
      const interests = getApiCategoriesForTopics(target.extras.topics)
      setIsMatching(true)
      try {
        const res = await requestPolicyRecommend(target)
        // 추천 응답에는 follow_ups가 없으므로 이전에 표시한 질문 정보를 유지합니다.
        setMatchResult((prev) => ({
          ...res.data,
          follow_ups: res.data.follow_ups ?? prev.follow_ups,
        }))
        setMatchSource(res.source)
        if (res.data.items.length > 0) {
          const preferred =
            res.data.items.find((item) => interests.includes(item.policy.category)) ??
            res.data.items[0]
          setSelectedPolicyId(preferred.policy.id)
        } else if (res.data.closed_reference && res.data.closed_reference.length > 0) {
          setSelectedPolicyId(res.data.closed_reference[0].policy.id)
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
    setMatchSource('fallback')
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

  const getChecklistItems = useCallback((policy: Policy) => {
    if (policy.documents && policy.documents.items.length > 0) {
      return policy.documents.items
    }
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
    const found =
      matchResult.items.find((item) => item.policy.id === selectedPolicyId) ??
      matchResult.closed_reference?.find((item) => item.policy.id === selectedPolicyId)
    if (found) return found
    if (matchResult.items[0]) return matchResult.items[0]
    if (matchResult.closed_reference?.[0]) return matchResult.closed_reference[0]
    const fallback = buildFallbackMatchResponse({
      age: profile.age,
      region: profile.sido,
      status: profile.status,
      interests: [],
    })
    return fallback.items[0]
  }, [
    matchResult.closed_reference,
    matchResult.items,
    profile.age,
    profile.sido,
    profile.status,
    selectedPolicyId,
  ])

  const value = useMemo<AppContextValue>(
    () => ({
      screen,
      navigate,
      goBack,
      resetAll,
      formOptions,
      profile,
      updateProfile,
      updateCategoryCondition,
      matchResult,
      matchSource,
      isMatching,
      runPolicyPreview,
      runPolicyMatch,
      selectedPolicyId,
      selectedMatchedPolicy,
      selectPolicy,
      updateExtras,
      getChecklistItems,
      checkedIndicesByPolicy,
      toggleChecklistItem,
      activeConditionCategory,
      setActiveConditionCategory,
      setSimulationValue,
      jumpTo,
    }),
    [
      screen,
      navigate,
      goBack,
      resetAll,
      formOptions,
      profile,
      updateProfile,
      updateCategoryCondition,
      matchResult,
      matchSource,
      isMatching,
      runPolicyPreview,
      runPolicyMatch,
      selectedPolicyId,
      selectedMatchedPolicy,
      selectPolicy,
      updateExtras,
      getChecklistItems,
      checkedIndicesByPolicy,
      toggleChecklistItem,
      activeConditionCategory,
      setSimulationValue,
      jumpTo,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
