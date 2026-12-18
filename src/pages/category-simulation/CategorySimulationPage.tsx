import {
  CATEGORY_SIM,
  evaluateCategory,
  getSimValue,
  isSimCategory,
  type SimCategory,
} from '@/entities/policy'
import { useAppState } from '@/features/app-flow'
import { cn, formatManWon } from '@/shared/lib'
import { Badge, Button, StepperCard } from '@/shared/ui'
import { StepHeader } from '@/widgets/step-header'
import styles from './CategorySimulation.module.css'

export function CategorySimulationPage() {
  const { profile, activeConditionCategory, setSimulationValue, navigate, goBack } = useAppState()

  const category: SimCategory = isSimCategory(activeConditionCategory)
    ? activeConditionCategory
    : 'job'
  const sim = CATEGORY_SIM[category]
  const value = getSimValue(profile, category)
  const evaluation = evaluateCategory(category, profile)

  const clamp = (next: number) => Math.min(sim.max, Math.max(sim.min, next))
  const thresholdTarget = clamp(evaluation.thresholdValue)
  const thresholdPercent = ((thresholdTarget - sim.min) / (sim.max - sim.min)) * 100

  const handleApplyThreshold = () => {
    setSimulationValue(category, thresholdTarget)
    navigate('category-result')
  }

  return (
    <section className={cn(styles.page, styles[`cat-${category}`])}>
      <StepHeader title={sim.headerTitle} onBack={goBack} />

      <div className={styles.content}>
        <p className={styles.subLead}>{sim.simLead}</p>
        <h1 className={styles.headline}>
          <span className={styles.headlineAccent}>예상 {formatManWon(evaluation.supportWon)}</span>
          <br />
          받을 수 있어요
        </h1>

        <div className={styles.simStack}>
          <StepperCard
            label={sim.stepperLabel}
            valueText={sim.formatValue(value)}
            onDecrement={() => setSimulationValue(category, clamp(value - sim.step))}
            onIncrement={() => setSimulationValue(category, clamp(value + sim.step))}
            disableDecrement={value <= sim.min}
            disableIncrement={value >= sim.max}
          />

          <div className={styles.compareCard}>
            <div className={styles.compareTop}>
              <span className={styles.compareTitle}>지원 한도 비교</span>
              <Badge tone={evaluation.isMaxed ? 'success' : 'primary'}>
                {evaluation.isMaxed ? '한도 도달' : '한도 미만'}
              </Badge>
            </div>

            <div className={styles.selectedRow}>
              <span className={styles.selectedLabel}>선택한 값</span>
              <span className={styles.selectedVal}>{sim.formatValue(value)}</span>
            </div>

            <div className={styles.barContainer}>
              <input
                type="range"
                min={sim.min}
                max={sim.max}
                step={sim.step}
                value={value}
                aria-label={`${sim.headerTitle} 슬라이더`}
                onChange={(e) => setSimulationValue(category, Number(e.target.value))}
              />
              <span
                className={styles.thresholdMarker}
                style={{ left: `${thresholdPercent}%` }}
                aria-hidden="true"
              />
            </div>

            <p className={cn(styles.compareHint, evaluation.isMaxed && styles.compareHintPass)}>
              {evaluation.isMaxed
                ? `지원 한도 ${formatManWon(evaluation.maxSupportWon)}에 도달했어요.`
                : `${sim.formatValue(thresholdTarget)}이면 한도 ${formatManWon(evaluation.maxSupportWon)}에 도달해요.`}
            </p>
            <p className={styles.compareSub}>{evaluation.supportText}</p>
          </div>
        </div>

        <p className={styles.ruleNote}>{sim.simNote}</p>
      </div>

      <div className={styles.footer}>
        {evaluation.isMaxed ? (
          <Button fullWidth onClick={() => navigate('category-result')}>
            결과 확인하기
          </Button>
        ) : (
          <Button fullWidth onClick={handleApplyThreshold}>
            {sim.formatValue(thresholdTarget)}으로 맞춰 보기
          </Button>
        )}
      </div>
    </section>
  )
}