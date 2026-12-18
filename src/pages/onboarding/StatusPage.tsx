import {
  Briefcase,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  Rocket,
  Search,
  Sparkles,
} from 'lucide-react'
import { STATUS_OPTIONS, type UserStatusValue } from '@/entities/user-profile'
import { useAppState } from '@/features/app-flow'
import { cn } from '@/shared/lib'
import { Button } from '@/shared/ui'
import { StepHeader } from '@/widgets/step-header'
import styles from './Onboarding.module.css'

const ICON_BY_STATUS: Record<UserStatusValue, typeof GraduationCap> = {
  학생: GraduationCap,
  취업준비: Search,
  재직: Briefcase,
  창업준비: Rocket,
  기타: Sparkles,
}

export function StatusPage() {
  const { profile, updateProfile, runPolicyMatch, isMatching, navigate, goBack } = useAppState()

  const handleConfirm = async () => {
    await runPolicyMatch()
    if (profile.interest === 'housing') {
      navigate('preview-housing')
    } else if (profile.interest === 'all') {
      navigate('preview-all')
    } else {
      navigate('preview-category')
    }
  }

  return (
    <section className={styles.page}>
      <StepHeader title="기본 정보" onBack={goBack} totalSteps={6} currentStep={4} />

      <div className={styles.content}>
        <h1 className={styles.title}>
          지금 어떤 상황에
          <br />
          가장 가까운가요?
        </h1>
        <p className={styles.subtitle}>현재 상태에 맞춰 혜택을 정리할게요.</p>

        <div className={styles.optionList} role="radiogroup" aria-label="현재 상태 선택">
          {STATUS_OPTIONS.map((item) => {
            const Icon = ICON_BY_STATUS[item.value]
            const isSelected = profile.status === item.value
            return (
              <button
                key={item.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={cn(styles.optionRow, isSelected && styles.optionRowSelected)}
                onClick={() => updateProfile({ status: item.value })}
              >
                <span className={styles.optionLeft}>
                  <Icon size={20} className={styles.optionIcon} />
                  <span className={styles.optionText}>{item.label}</span>
                </span>
                {isSelected ? (
                  <CheckCircle2 size={20} className={styles.optionIcon} />
                ) : (
                  <ChevronRight size={18} className={styles.optionChevron} />
                )}
              </button>
            )
          })}
        </div>
      </div>

      <div className={styles.footer}>
        <Button fullWidth onClick={handleConfirm} disabled={isMatching}>
          {isMatching ? '혜택을 계산하고 있어요...' : '예상 혜택 확인하기'}
        </Button>
      </div>
    </section>
  )
}
