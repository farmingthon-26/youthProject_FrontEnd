import { useAppState } from '@/features/app-flow'
import { birthDateFromAge, calculateInternationalAge } from '@/shared/lib'
import { Button, Mascot } from '@/shared/ui'
import { StepHeader } from '@/widgets/step-header'
import styles from './Onboarding.module.css'

export function AgePage() {
  const { profile, updateProfile, navigate, goBack } = useAppState()

  const handleDateChange = (birthDate: string) => {
    const calculatedAge = calculateInternationalAge(birthDate)
    updateProfile({ birthDate, age: calculatedAge })
  }

  const handleSliderChange = (age: number) => {
    updateProfile({
      age,
      birthDate: birthDateFromAge(age),
    })
  }

  return (
    <section className={styles.page}>
      <StepHeader title="기본 정보" onBack={goBack} totalSteps={6} currentStep={2} />

      <div className={styles.content}>
        <h1 className={styles.title}>
          만 나이를
          <br />
          알려주세요
        </h1>
        <p className={styles.subtitle}>이 시안에서는 만 19~34세를 체험할 수 있어요.</p>

        <div className={styles.ageMascot}>
          <Mascot variant="compact" />
        </div>

        <div className={styles.ageCard}>
          <div className={styles.ageHighlightRow}>
            <span className={styles.ageFieldLabel}>현재 입력된 만 나이</span>
            <span className={styles.ageNumber}>만 {profile.age}세</span>
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="birth-date-input" className={styles.ageFieldLabel}>
              생년월일 선택
            </label>
            <div className={styles.dateInputWrap}>
              <input
                id="birth-date-input"
                type="date"
                className={styles.dateInput}
                value={profile.birthDate}
                min="1985-01-01"
                max="2008-12-31"
                onChange={(e) => handleDateChange(e.target.value)}
              />
            </div>
          </div>

          <div className={styles.sliderBlock}>
            <label htmlFor="age-slider" className={styles.ageFieldLabel}>
              슬라이더로 빠르게 맞추기
            </label>
            <input
              id="age-slider"
              type="range"
              min={19}
              max={34}
              value={Math.min(34, Math.max(19, profile.age))}
              onChange={(e) => handleSliderChange(Number(e.target.value))}
            />
            <div className={styles.sliderBounds}>
              <span>만 19세</span>
              <span>만 26세</span>
              <span>만 34세</span>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.footer}>
        <Button fullWidth onClick={() => navigate('region')}>
          다음
        </Button>
      </div>
    </section>
  )
}
