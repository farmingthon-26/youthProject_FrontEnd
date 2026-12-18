import {
  Briefcase,
  CreditCard,
  GraduationCap,
  Heart,
  Home,
  Leaf,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { simulateHousingCost, type HousingSimResponse } from '@/entities/match'
import {
  EXTRA_TOPIC_OPTIONS,
  type AttributeAnswer,
  type ExtraConditions,
  type ExtraTopic,
} from '@/entities/user-profile'
import { useAppState } from '@/features/app-flow'
import { cn, formatManUnit, formatManWon } from '@/shared/lib'
import { Button, StepperCard } from '@/shared/ui'
import { StepHeader } from '@/widgets/step-header'
import styles from './ExtraConditionsPage.module.css'

const TOPIC_ICON: Record<ExtraTopic, LucideIcon> = {
  housing: Home,
  job: Briefcase,
  education: GraduationCap,
  finance: CreditCard,
  welfare: Heart,
  startup: Leaf,
}

const TOPIC_TITLE: Record<ExtraTopic, string> = {
  housing: '주거',
  job: '일자리',
  education: '교육',
  finance: '금융',
  welfare: '복지문화',
  startup: '창업',
}

const HOUSING_TYPES = [
  { value: 'independent_plan', label: '독립 예정' },
  { value: 'monthly', label: '월세' },
  { value: 'jeonse', label: '전세' },
  { value: 'family', label: '가족과 거주' },
] as const

const GRADUATIONS = [
  { value: 'enrolled', label: '재학' },
  { value: 'expected', label: '졸업 예정' },
  { value: 'graduated', label: '졸업' },
  { value: 'other', label: '기타' },
] as const

const WORK_TYPES = [
  { value: 'none', label: '미취업' },
  { value: 'parttime', label: '아르바이트' },
  { value: 'fulltime', label: '재직 중' },
  { value: 'freelancer', label: '프리랜서' },
  { value: 'other', label: '기타' },
] as const

const STUDY_STATUSES = [
  { value: 'enrolled', label: '재학' },
  { value: 'leave', label: '휴학' },
  { value: 'graduated', label: '졸업' },
  { value: 'other', label: '기타' },
] as const

const INCOME_BRACKETS = [
  { value: 'under_100', label: '100만 미만' },
  { value: '100_to_200', label: '100~200만' },
  { value: 'over_200', label: '200만 이상' },
  { value: 'unknown', label: '모름' },
] as const

const ATTRIBUTE_ANSWERS = [
  { value: 'yes', label: '해당돼요' },
  { value: 'no', label: '아니에요' },
  { value: 'unknown', label: '모름' },
] as const

const DEFAULT_ATTRIBUTE_KEY = 'sme'
const DEFAULT_ATTRIBUTE_LABEL = '중소기업 재직 등 특화 대상에 해당하나요?'

const STARTUP_STATUSES = [
  { value: 'preparing', label: '준비 중' },
  { value: 'running', label: '사업 운영 중' },
  { value: 'closed', label: '폐업' },
] as const

const STARTUP_PERIODS = [
  { value: 'under_1y', label: '1년 미만' },
  { value: '1_to_3y', label: '1~3년' },
  { value: 'over_3y', label: '3년 이상' },
] as const

interface ChipGroupProps<T extends string> {
  label: string
  options: ReadonlyArray<{ value: T; label: string }>
  value: T | null
  onChange: (next: T | null) => void
}

function ChipGroup<T extends string>({ label, options, value, onChange }: ChipGroupProps<T>) {
  return (
    <div className={styles.chipRow} role="group" aria-label={label}>
      {options.map((option) => {
        const isSelected = value === option.value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isSelected}
            className={cn(styles.chip, isSelected && styles.chipSelected)}
            onClick={() => onChange(isSelected ? null : option.value)}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export function ExtraConditionsPage() {
  const {
    profile,
    matchResult,
    matchSource,
    updateExtras,
    updateCategoryCondition,
    runPolicyMatch,
    isMatching,
    navigate,
    goBack,
  } = useAppState()

  const { extras } = profile
  const { depositMan, monthlyRentMan } = profile.conditions.housing
  const has = (topic: ExtraTopic) => extras.topics.includes(topic)

  const [housingSim, setHousingSim] = useState<HousingSimResponse | null>(null)
  const [isSimulating, setIsSimulating] = useState(false)

  const showDepositStepper = extras.housingType !== 'family'
  const showRentStepper = extras.housingType !== 'family' && extras.housingType !== 'jeonse'

  useEffect(() => {
    if (matchSource !== 'api' || !extras.topics.includes('housing') || !extras.housingCostTouched) {
      return
    }
    if (!showDepositStepper) return

    let active = true
    const timer = window.setTimeout(() => {
      setIsSimulating(true)
      const depositWon = Math.max(0, Math.round(depositMan * 10_000))
      const rentWon = showRentStepper ? Math.max(0, Math.round(monthlyRentMan * 10_000)) : undefined
      simulateHousingCost(profile, { depositWon, rentWon })
        .then((res) => {
          if (active) setHousingSim(res)
        })
        .catch(() => {
          if (active) setHousingSim(null)
        })
        .finally(() => {
          if (active) setIsSimulating(false)
        })
    }, 300)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [
    depositMan,
    extras.housingCostTouched,
    extras.topics,
    matchSource,
    monthlyRentMan,
    profile,
    showDepositStepper,
    showRentStepper,
  ])

  const showEnrollmentQuestions = profile.education !== '대학교 졸업'
  const filteredGraduations =
    profile.education === '대학교 재학'
      ? GRADUATIONS.filter((g) => g.value === 'enrolled' || g.value === 'expected')
      : GRADUATIONS
  const filteredStudyStatuses =
    profile.education === '대학교 재학'
      ? STUDY_STATUSES.filter((s) => s.value === 'enrolled' || s.value === 'leave')
      : profile.education === '고졸 이하'
        ? STUDY_STATUSES.filter((s) => s.value !== 'leave')
        : STUDY_STATUSES

  // follow_ups가 없으면 기본 질문(sme)을 표시합니다. 응답은 실제로 답한 키로만 저장합니다.
  const attributeFollowUp = matchResult.follow_ups?.find((f) => f.kind === 'attribute')
  const attributeKey = attributeFollowUp?.id ?? DEFAULT_ATTRIBUTE_KEY
  const attributeQuestionLabel = attributeFollowUp?.label ?? DEFAULT_ATTRIBUTE_LABEL
  const attributeAnswer = extras.attributeAnswers[attributeKey] ?? null

  const setAttributeAnswer = (next: AttributeAnswer | null) => {
    const nextAnswers = { ...extras.attributeAnswers }
    if (next) nextAnswers[attributeKey] = next
    else delete nextAnswers[attributeKey]
    updateExtras({ attributeAnswers: nextAnswers })
  }

  const toggleTopic = (topic: ExtraTopic) => {
    const topics = has(topic)
      ? extras.topics.filter((item) => item !== topic)
      : EXTRA_TOPIC_OPTIONS.map((item) => item.key).filter(
          (key) => key === topic || extras.topics.includes(key),
        )
    updateExtras({ topics })
  }

  const set = <K extends keyof ExtraConditions>(key: K) => (value: ExtraConditions[K]) =>
    updateExtras({ [key]: value } as Partial<ExtraConditions>)

  const handleRecommend = async () => {
    await runPolicyMatch()
    navigate('policy-detail')
  }

  const renderHeading = (topic: ExtraTopic) => {
    const Icon = TOPIC_ICON[topic]
    return (
      <h2 className={styles.sectionTitle}>
        <Icon size={18} className={styles.sectionIcon} />
        {TOPIC_TITLE[topic]}
      </h2>
    )
  }

  return (
    <section className={styles.page}>
      <StepHeader title="나의 추가 조건" onBack={goBack} />

      <div className={styles.content}>
        <h1 className={styles.title}>나의 추가 조건</h1>
        <p className={styles.subtitle}>관심 분야를 고르면 맞는 질문만 보여요.</p>

        <div className={styles.topicRow} role="group" aria-label="관심 분야 선택">
          {EXTRA_TOPIC_OPTIONS.map((topic) => {
            const isSelected = has(topic.key)
            return (
              <button
                key={topic.key}
                type="button"
                aria-pressed={isSelected}
                className={cn(styles.chip, styles.topicChip, isSelected && styles.chipSelected)}
                onClick={() => toggleTopic(topic.key)}
              >
                {topic.label}
              </button>
            )
          })}
        </div>

        {has('housing') && (
          <div className={styles.section}>
            {renderHeading('housing')}
            <p className={styles.question}>현재 어떻게 살고 있나요?</p>
            <ChipGroup
              label="거주 형태"
              options={HOUSING_TYPES}
              value={extras.housingType}
              onChange={set('housingType')}
            />
            <div className={styles.chipRow} role="group" aria-label="무주택 여부">
              <button
                type="button"
                aria-pressed={extras.isHomeless}
                className={cn(styles.chip, extras.isHomeless && styles.chipSelected)}
                onClick={() => updateExtras({ isHomeless: !extras.isHomeless })}
              >
                무주택
              </button>
            </div>
            {showDepositStepper && (
              <>
                <p className={styles.question}>
                  {showRentStepper ? '보증금과 월세는 얼마인가요?' : '보증금은 얼마인가요?'}
                </p>
                <div className={styles.stepperStack}>
                  <StepperCard
                    label="보증금 · 500만 원씩"
                    valueText={formatManUnit(depositMan)}
                    onDecrement={() => {
                      updateExtras({ housingCostTouched: true })
                      updateCategoryCondition('housing', {
                        depositMan: Math.max(0, depositMan - 500),
                      })
                    }}
                    onIncrement={() => {
                      updateExtras({ housingCostTouched: true })
                      updateCategoryCondition('housing', {
                        depositMan: Math.min(12000, depositMan + 500),
                      })
                    }}
                    disableDecrement={depositMan <= 0}
                    disableIncrement={depositMan >= 12000}
                  />
                  {showRentStepper && (
                    <StepperCard
                      label="월세 · 1만 원씩"
                      valueText={formatManUnit(monthlyRentMan)}
                      onDecrement={() => {
                        updateExtras({ housingCostTouched: true })
                        updateCategoryCondition('housing', {
                          monthlyRentMan: Math.max(10, monthlyRentMan - 1),
                        })
                      }}
                      onIncrement={() => {
                        updateExtras({ housingCostTouched: true })
                        updateCategoryCondition('housing', {
                          monthlyRentMan: Math.min(150, monthlyRentMan + 1),
                        })
                      }}
                      disableDecrement={monthlyRentMan <= 10}
                      disableIncrement={monthlyRentMan >= 150}
                    />
                  )}
                </div>
              </>
            )}
            {isSimulating && (
              <p className={styles.simMeta}>주거비 기준을 시뮬레이션하고 있어요...</p>
            )}
            {!isSimulating && housingSim && housingSim.results.length > 0 && (
              <div className={styles.simBox} aria-label="월세 시뮬레이션 결과">
                {housingSim.results.slice(0, 2).map((item) => {
                  const { cost_check } = item
                  const statusLabel =
                    item.verdict === 'cost_exceeds'
                      ? '주거비 기준 초과'
                      : item.verdict === 'cost_unknown'
                        ? '금액 추가 입력 필요'
                        : '주거비 기준 충족'
                  return (
                    <div key={item.policy_id} className={styles.simItem}>
                      <div className={styles.simHeader}>
                        <span className={styles.simName}>
                          {item.name}
                          {item.reference_only ? ' (지난 공고 참고)' : ''}
                        </span>
                        <span
                          className={cn(
                            styles.simBadge,
                            item.verdict === 'cost_exceeds' && styles.simBadgeWarn,
                          )}
                        >
                          {statusLabel}
                        </span>
                      </div>
                      {cost_check.converted_rent !== null && (
                        <p className={styles.simLine}>
                          환산월세 약 {formatManWon(cost_check.converted_rent)}
                          {cost_check.limit !== null
                            ? ` / 기준 ${formatManWon(cost_check.limit)}`
                            : ''}
                        </p>
                      )}
                      {item.verdict === 'cost_exceeds' && cost_check.hint && (
                        <p className={styles.simHint}>
                          {cost_check.hint.reduce_rent_by !== null &&
                          cost_check.hint.reduce_rent_by !== undefined
                            ? `월세를 ${formatManWon(cost_check.hint.reduce_rent_by)} 낮추면 기준 이내예요.`
                            : cost_check.hint.reduce_deposit_by !== null &&
                                cost_check.hint.reduce_deposit_by !== undefined
                              ? `보증금을 ${formatManWon(cost_check.hint.reduce_deposit_by)} 낮추면 기준 이내예요.`
                              : '보증금과 월세를 함께 조정해 보세요.'}
                        </p>
                      )}
                    </div>
                  )
                })}
                <p className={styles.simNotice}>{housingSim.notice}</p>
              </div>
            )}
          </div>
        )}

        {has('job') && (
          <div className={styles.section}>
            {renderHeading('job')}
            {showEnrollmentQuestions && (
              <>
                <p className={styles.question}>졸업하셨나요?</p>
                <ChipGroup
                  label="졸업 여부"
                  options={filteredGraduations}
                  value={extras.graduation}
                  onChange={set('graduation')}
                />
              </>
            )}
            <p className={styles.question}>현재 근로 형태는 무엇인가요?</p>
            <ChipGroup
              label="근로 형태"
              options={WORK_TYPES}
              value={extras.workType}
              onChange={set('workType')}
            />
            {extras.workType === 'other' && (
              <input
                type="text"
                className={styles.textInput}
                placeholder="현재 근로 형태를 직접 입력해 주세요."
                maxLength={50}
                value={extras.workTypeNote}
                onChange={(e) => updateExtras({ workTypeNote: e.target.value })}
                aria-label="근로 형태 직접 입력"
              />
            )}
          </div>
        )}

        {has('education') && showEnrollmentQuestions && (
          <div className={styles.section}>
            {renderHeading('education')}
            <p className={styles.question}>현재 학업 상태는 어떤가요?</p>
            <ChipGroup
              label="학업 상태"
              options={filteredStudyStatuses}
              value={extras.studyStatus}
              onChange={set('studyStatus')}
            />
          </div>
        )}

        {has('finance') && (
          <div className={styles.section}>
            {renderHeading('finance')}
            <p className={styles.question}>월 소득은 얼마인가요?</p>
            <ChipGroup
              label="월 소득"
              options={INCOME_BRACKETS}
              value={extras.incomeBracket}
              onChange={set('incomeBracket')}
            />
          </div>
        )}

        {has('welfare') && (
          <div className={styles.section}>
            {renderHeading('welfare')}
            <p className={styles.question}>{attributeQuestionLabel}</p>
            <ChipGroup
              label="정책별 필요 조건"
              options={ATTRIBUTE_ANSWERS}
              value={attributeAnswer}
              onChange={setAttributeAnswer}
            />
          </div>
        )}

        {has('startup') && (
          <div className={styles.section}>
            {renderHeading('startup')}
            <p className={styles.question}>현재 창업 상태는 어떤가요?</p>
            <ChipGroup
              label="창업 상태"
              options={STARTUP_STATUSES}
              value={extras.startupStatus}
              onChange={(next) =>
                updateExtras({
                  startupStatus: next,
                  ...(next === 'preparing' ? { startupPeriod: null } : {}),
                })
              }
            />
            {extras.startupStatus !== 'preparing' && (
              <>
                <p className={styles.question}>
                  사업을 시작한 지 얼마나 됐나요? (준비 중이면 숨김)
                </p>
                <ChipGroup
                  label="사업 기간"
                  options={STARTUP_PERIODS}
                  value={extras.startupPeriod}
                  onChange={set('startupPeriod')}
                />
              </>
            )}
          </div>
        )}
      </div>

      <div className={styles.footer}>
        <p className={styles.optionalNote}>모든 추가 조건은 선택 사항입니다.</p>
        <Button fullWidth onClick={handleRecommend} disabled={isMatching}>
          {isMatching ? '정책을 찾고 있어요...' : '맞춤 정책 추천받기'}
        </Button>
      </div>
    </section>
  )
}
