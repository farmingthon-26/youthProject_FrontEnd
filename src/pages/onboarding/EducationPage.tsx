import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  School,
  Sparkles,
} from 'lucide-react'
import { EDUCATION_OPTIONS, type EducationLevel } from '@/entities/user-profile'
import { useAppState } from '@/features/app-flow'
import { cn } from '@/shared/lib'
import { Button } from '@/shared/ui'
import { StepHeader } from '@/widgets/step-header'
import styles from './Onboarding.module.css'

const ICON_BY_EDUCATION: Record<EducationLevel, typeof GraduationCap> = {
  '고졸 이하': School,
  '대학교 재학': BookOpen,
  '대학교 졸업': GraduationCap,
  기타: Sparkles,
}

export function EducationPage() {
  const { profile, updateProfile, runPolicyPreview, isMatching, navigate, goBack } = useAppState()

  const handleConfirm = async () => {
    await runPolicyPreview()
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
      <StepHeader title="기본 정보" onBack={goBack} totalSteps={4} currentStep={4} />

      <div className={styles.content}>
        <h1 className={styles.title}>
          현재 학력은
          <br />
          어떻게 되나요?
        </h1>
        <p className={styles.subtitle}>학력에 맞는 혜택을 찾아드릴게요.</p>

        <div className={styles.optionList} role="radiogroup" aria-label="현재 학력 선택">
          {EDUCATION_OPTIONS.map((item) => {
            const Icon = ICON_BY_EDUCATION[item.value]
            const isSelected = profile.education === item.value
            return (
              <button
                key={item.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={cn(styles.optionRow, isSelected && styles.optionRowSelected)}
                onClick={() => updateProfile({ education: item.value })}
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

        {profile.education === '기타' && (
          <input
            type="text"
            className={styles.otherInput}
            placeholder="대학원 재학 등 세부 학력을 입력해 주세요 (선택)"
            maxLength={50}
            value={profile.educationOtherNote}
            onChange={(e) => updateProfile({ educationOtherNote: e.target.value })}
            aria-label="기타 학력 직접 입력"
          />
        )}
      </div>

      <div className={styles.footer}>
        <Button fullWidth onClick={handleConfirm} disabled={isMatching}>
          {isMatching ? '혜택을 계산하고 있어요...' : '예상 혜택 확인하기'}
        </Button>
      </div>
    </section>
  )
}
