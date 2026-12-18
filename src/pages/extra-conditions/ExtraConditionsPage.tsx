import {
  Briefcase,
  CreditCard,
  GraduationCap,
  Heart,
  Home,
  Leaf,
  type LucideIcon,
} from 'lucide-react'
import {
  EXTRA_TOPIC_OPTIONS,
  type ExtraConditions,
  type ExtraTopic,
} from '@/entities/user-profile'
import { useAppState } from '@/features/app-flow'
import { cn, formatManUnit } from '@/shared/lib'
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
  { value: 'fulltime', label: '정규직' },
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

const WELFARE_NEEDS = [
  { value: 'applicable', label: '해당 여부' },
  { value: 'unknown', label: '모름' },
] as const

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
            <p className={styles.question}>보증금과 월세는 얼마인가요?</p>
            <div className={styles.stepperStack}>
              <StepperCard
                label="보증금 · 500만 원씩"
                valueText={formatManUnit(depositMan)}
                onDecrement={() =>
                  updateCategoryCondition('housing', { depositMan: Math.max(0, depositMan - 500) })
                }
                onIncrement={() =>
                  updateCategoryCondition('housing', {
                    depositMan: Math.min(12000, depositMan + 500),
                  })
                }
                disableDecrement={depositMan <= 0}
                disableIncrement={depositMan >= 12000}
              />
              <StepperCard
                label="월세 · 1만 원씩"
                valueText={formatManUnit(monthlyRentMan)}
                onDecrement={() =>
                  updateCategoryCondition('housing', {
                    monthlyRentMan: Math.max(10, monthlyRentMan - 1),
                  })
                }
                onIncrement={() =>
                  updateCategoryCondition('housing', {
                    monthlyRentMan: Math.min(150, monthlyRentMan + 1),
                  })
                }
                disableDecrement={monthlyRentMan <= 10}
                disableIncrement={monthlyRentMan >= 150}
              />
            </div>
          </div>
        )}

        {has('job') && (
          <div className={styles.section}>
            {renderHeading('job')}
            <p className={styles.question}>졸업하셨나요?</p>
            <ChipGroup
              label="졸업 여부"
              options={GRADUATIONS}
              value={extras.graduation}
              onChange={set('graduation')}
            />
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
                value={extras.workTypeNote}
                onChange={(e) => updateExtras({ workTypeNote: e.target.value })}
                aria-label="근로 형태 직접 입력"
              />
            )}
          </div>
        )}

        {has('education') && (
          <div className={styles.section}>
            {renderHeading('education')}
            <p className={styles.question}>현재 학업 상태는 어떤가요?</p>
            <ChipGroup
              label="학업 상태"
              options={STUDY_STATUSES}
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
            <p className={styles.question}>정책별 필요한 조건</p>
            <ChipGroup
              label="정책별 필요 조건"
              options={WELFARE_NEEDS}
              value={extras.welfareNeed}
              onChange={set('welfareNeed')}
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
