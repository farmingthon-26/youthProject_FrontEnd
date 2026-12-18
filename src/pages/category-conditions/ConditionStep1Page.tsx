import {
  Briefcase,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  Home,
  KeyRound,
  Rocket,
  Users,
  Wallet,
} from 'lucide-react'
import type { LivingSituation } from '@/entities/user-profile'
import { useAppState } from '@/features/app-flow'
import { cn } from '@/shared/lib'
import { Button } from '@/shared/ui'
import { StepHeader } from '@/widgets/step-header'
import styles from './CategoryConditions.module.css'

const LIVING_OPTIONS: Array<{ value: LivingSituation; label: string; icon: typeof KeyRound }> = [
  { value: 'preparing', label: '독립을 준비 중이에요', icon: KeyRound },
  { value: 'renting', label: '이미 월세로 살고 있어요', icon: Home },
  { value: 'with_family', label: '가족과 함께 살고 있어요', icon: Users },
]

export function ConditionStep1Page() {
  const {
    activeConditionCategory,
    profile,
    updateCategoryCondition,
    navigate,
    goBack,
  } = useAppState()

  if (activeConditionCategory === 'housing') {
    const selected = profile.conditions.housing.livingSituation
    return (
      <section className={styles.page}>
        <StepHeader title="주거 조건" onBack={goBack} totalSteps={6} currentStep={5} />
        <div className={styles.content}>
          <h1 className={styles.title}>
            지금 어떻게
            <br />
            살고 있나요?
          </h1>
          <p className={styles.subtitle}>이사할 집의 조건을 미리 넣어도 돼요.</p>

          <div className={styles.optionList} role="radiogroup" aria-label="주거 형태 선택">
            {LIVING_OPTIONS.map((item) => {
              const Icon = item.icon
              const isSelected = selected === item.value
              return (
                <button
                  key={item.value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={cn(styles.optionRow, isSelected && styles.optionRowSelected)}
                  onClick={() => updateCategoryCondition('housing', { livingSituation: item.value })}
                >
                  <span className={styles.optionLeft}>
                    <Icon size={20} className={styles.optionIcon} />
                    <span className={styles.optionText}>{item.label}</span>
                  </span>
                  {isSelected ? (
                    <CheckCircle2 size={20} className={styles.optionIcon} />
                  ) : (
                    <ChevronRight size={18} className={styles.chevron} />
                  )}
                </button>
              )
            })}
          </div>
        </div>
        <div className={styles.footer}>
          <Button fullWidth onClick={() => navigate('condition-step-2')}>
            이사할 집 비교하기
          </Button>
        </div>
      </section>
    )
  }

  if (activeConditionCategory === 'job') {
    const selected = profile.conditions.job.desiredSupport
    const options = [
      { value: 'allowance' as const, label: '구직활동 수당을 찾고 있어요' },
      { value: 'interview' as const, label: '면접·취업 준비 비용이 필요해요' },
      { value: 'internship' as const, label: '인턴·일경험 프로그램이 궁금해요' },
    ]
    return (
      <section className={styles.page}>
        <StepHeader title="일자리 조건" onBack={goBack} totalSteps={6} currentStep={5} />
        <div className={styles.content}>
          <h1 className={styles.title}>
            어떤 일자리 지원이
            <br />
            가장 필요하신가요?
          </h1>
          <p className={styles.subtitle}>선택한 목적에 맞춰 신청 가능한 혜택을 정리해요.</p>
          <div className={styles.optionList}>
            {options.map((opt) => {
              const isSelected = selected === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  className={cn(styles.optionRow, isSelected && styles.optionRowSelected)}
                  onClick={() => updateCategoryCondition('job', { desiredSupport: opt.value })}
                >
                  <span className={styles.optionLeft}>
                    <Briefcase size={20} className={styles.optionIcon} />
                    <span className={styles.optionText}>{opt.label}</span>
                  </span>
                  {isSelected ? (
                    <CheckCircle2 size={20} className={styles.optionIcon} />
                  ) : (
                    <ChevronRight size={18} className={styles.chevron} />
                  )}
                </button>
              )
            })}
          </div>
        </div>
        <div className={styles.footer}>
          <Button fullWidth onClick={() => navigate('condition-step-2')}>
            내 결과 보기
          </Button>
        </div>
      </section>
    )
  }

  if (activeConditionCategory === 'education') {
    const selected = profile.conditions.education.targetGoal
    const options = [
      { value: 'certificate' as const, label: '어학·자격증 응시료 지원' },
      { value: 'tuition' as const, label: '등록금·국가장학 보조' },
      { value: 'bootcamp' as const, label: '직업교육·부트캠프 수강비' },
    ]
    return (
      <section className={styles.page}>
        <StepHeader title="교육 조건" onBack={goBack} totalSteps={6} currentStep={5} />
        <div className={styles.content}>
          <h1 className={styles.title}>
            어떤 교육 혜택을
            <br />
            알아보고 있나요?
          </h1>
          <p className={styles.subtitle}>휴학생이나 단기 알바 중에도 받을 수 있는 지원이 있어요.</p>
          <div className={styles.optionList}>
            {options.map((opt) => {
              const isSelected = selected === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  className={cn(styles.optionRow, isSelected && styles.optionRowSelected)}
                  onClick={() => updateCategoryCondition('education', { targetGoal: opt.value })}
                >
                  <span className={styles.optionLeft}>
                    <GraduationCap size={20} className={styles.optionIcon} />
                    <span className={styles.optionText}>{opt.label}</span>
                  </span>
                  {isSelected ? (
                    <CheckCircle2 size={20} className={styles.optionIcon} />
                  ) : (
                    <ChevronRight size={18} className={styles.chevron} />
                  )}
                </button>
              )
            })}
          </div>
        </div>
        <div className={styles.footer}>
          <Button fullWidth onClick={() => navigate('condition-step-2')}>
            내 결과 보기
          </Button>
        </div>
      </section>
    )
  }

  if (activeConditionCategory === 'finance') {
    const selected = profile.conditions.finance.incomeBracket
    const options = [
      { value: 'under_100' as const, label: '기준 중위소득 100% 이하' },
      { value: '100_to_150' as const, label: '기준 중위소득 100% ~ 150%' },
      { value: 'over_150' as const, label: '기준 중위소득 150% 초과 / 잘 몰라요' },
    ]
    return (
      <section className={styles.page}>
        <StepHeader title="금융·복지 조건" onBack={goBack} totalSteps={6} currentStep={5} />
        <div className={styles.content}>
          <h1 className={styles.title}>
            현재 소득 구간이
            <br />
            어느 정도인가요?
          </h1>
          <p className={styles.subtitle}>청년 도약 적금 및 문화패스 대상 여부를 확인해요.</p>
          <div className={styles.optionList}>
            {options.map((opt) => {
              const isSelected = selected === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  className={cn(styles.optionRow, isSelected && styles.optionRowSelected)}
                  onClick={() => updateCategoryCondition('finance', { incomeBracket: opt.value })}
                >
                  <span className={styles.optionLeft}>
                    <Wallet size={20} className={styles.optionIcon} />
                    <span className={styles.optionText}>{opt.label}</span>
                  </span>
                  {isSelected ? (
                    <CheckCircle2 size={20} className={styles.optionIcon} />
                  ) : (
                    <ChevronRight size={18} className={styles.chevron} />
                  )}
                </button>
              )
            })}
          </div>
        </div>
        <div className={styles.footer}>
          <Button fullWidth onClick={() => navigate('condition-step-2')}>
            내 결과 보기
          </Button>
        </div>
      </section>
    )
  }

  const selectedStage = profile.conditions.startup.stage
  const startupOptions = [
    { value: 'idea' as const, label: '아이디어 구상 단계예요' },
    { value: 'pre_founder' as const, label: '예비 창업자로 준비 중이에요' },
    { value: 'under_3y' as const, label: '창업 3년 미만 초기 기업이에요' },
  ]

  return (
    <section className={styles.page}>
      <StepHeader title="참여·기반 조건" onBack={goBack} totalSteps={6} currentStep={5} />
      <div className={styles.content}>
        <h1 className={styles.title}>
          현재 창업·참여 단계는
          <br />
          어디에 해당하나요?
        </h1>
        <p className={styles.subtitle}>단계별 사업화 자금과 공간 지원을 찾아드릴게요.</p>
        <div className={styles.optionList}>
          {startupOptions.map((opt) => {
            const isSelected = selectedStage === opt.value
            return (
              <button
                key={opt.value}
                type="button"
                className={cn(styles.optionRow, isSelected && styles.optionRowSelected)}
                onClick={() => updateCategoryCondition('startup', { stage: opt.value })}
              >
                <span className={styles.optionLeft}>
                  <Rocket size={20} className={styles.optionIcon} />
                  <span className={styles.optionText}>{opt.label}</span>
                </span>
                {isSelected ? (
                  <CheckCircle2 size={20} className={styles.optionIcon} />
                ) : (
                  <ChevronRight size={18} className={styles.chevron} />
                )}
              </button>
            )
          })}
        </div>
      </div>
      <div className={styles.footer}>
        <Button fullWidth onClick={() => navigate('condition-step-2')}>
          내 결과 보기
        </Button>
      </div>
    </section>
  )
}
