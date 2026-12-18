import {
  Briefcase,
  CheckCircle2,
  GraduationCap,
  Home,
  LayoutGrid,
  Users,
  Wallet,
} from 'lucide-react'
import { INTEREST_OPTIONS, type InterestKey } from '@/entities/user-profile'
import { useAppState } from '@/features/app-flow'
import { cn } from '@/shared/lib'
import { Button } from '@/shared/ui'
import { StepHeader } from '@/widgets/step-header'
import styles from './Onboarding.module.css'

const ICON_BY_INTEREST: Record<InterestKey, typeof Home> = {
  housing: Home,
  job: Briefcase,
  education: GraduationCap,
  finance: Wallet,
  startup: Users,
  all: LayoutGrid,
}

export function InterestPage() {
  const { profile, updateProfile, navigate, goBack } = useAppState()

  return (
    <section className={styles.page}>
      <StepHeader title="관심 분야" onBack={goBack} totalSteps={4} currentStep={1} />

      <div className={styles.content}>
        <h1 className={styles.title}>
          어떤 혜택을
          <br />
          찾고 있나요?
        </h1>
        <p className={styles.subtitle}>한 분야를 고르거나 전체를 둘러보세요.</p>

        <div className={styles.interestGrid} role="radiogroup" aria-label="관심 분야 선택">
          {INTEREST_OPTIONS.map((item) => {
            const Icon = ICON_BY_INTEREST[item.key]
            const isSelected = profile.interest === item.key
            return (
              <button
                key={item.key}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={cn(
                  styles.interestCard,
                  isSelected && styles.interestCardSelected,
                )}
                onClick={() => updateProfile({ interest: item.key })}
              >
                <span className={cn(styles.iconTile, styles[`tint-${item.tintVar}`])}>
                  <Icon size={22} />
                </span>
                {isSelected && <CheckCircle2 size={20} className={styles.checkMark} />}
                <span className={styles.interestLabel}>{item.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className={styles.footer}>
        <Button fullWidth onClick={() => navigate('age')}>
          다음
        </Button>
      </div>
    </section>
  )
}
