import { evaluateSeoulRentRule } from '@/entities/policy'
import { useAppState } from '@/features/app-flow'
import { cn, formatManUnit } from '@/shared/lib'
import { Badge, Button, StepperCard } from '@/shared/ui'
import { StepHeader } from '@/widgets/step-header'
import styles from './HousingSimulation.module.css'

const SLIDER_MIN = 30
const SLIDER_MAX = 100

export function RentSimulationPage() {
  const { profile, updateCategoryCondition, navigate, goBack } = useAppState()
  const { depositMan, monthlyRentMan } = profile.conditions.housing
  const evaluation = evaluateSeoulRentRule(depositMan, monthlyRentMan)

  const thresholdPercent = Math.min(
    100,
    Math.max(0, ((evaluation.maxAllowedRentMan - SLIDER_MIN) / (SLIDER_MAX - SLIDER_MIN)) * 100),
  )

  const handleApplyRecommendedRent = () => {
    updateCategoryCondition('housing', {
      monthlyRentMan: evaluation.maxAllowedRentMan,
    })
    navigate('housing-result')
  }

  return (
    <section className={styles.page}>
      <StepHeader title="월세 시뮬레이션" onBack={goBack} />

      <div className={styles.content}>
        <p className={styles.subLead}>보증금 {formatManUnit(depositMan)}일 때</p>
        <h1 className={styles.headline}>
          <span className={styles.headlineAccent}>
            월세 {formatManUnit(evaluation.maxAllowedRentMan)}까지
          </span>
          <br />
          주거비 기준에 맞아요
        </h1>

        <div className={styles.simStack}>
          <StepperCard
            label="월세 바꿔 보기"
            valueText={formatManUnit(monthlyRentMan)}
            onDecrement={() =>
              updateCategoryCondition('housing', {
                monthlyRentMan: Math.max(SLIDER_MIN, monthlyRentMan - 1),
              })
            }
            onIncrement={() =>
              updateCategoryCondition('housing', {
                monthlyRentMan: Math.min(SLIDER_MAX, monthlyRentMan + 1),
              })
            }
            disableDecrement={monthlyRentMan <= SLIDER_MIN}
            disableIncrement={monthlyRentMan >= SLIDER_MAX}
          />

          <div className={styles.compareCard}>
            <div className={styles.compareTop}>
              <span className={styles.compareTitle}>주거비 비교</span>
              <Badge tone={evaluation.isEligible ? 'success' : 'danger'}>
                {evaluation.isEligible ? '기준 충족' : '기준 초과'}
              </Badge>
            </div>

            <div className={styles.selectedRentRow}>
              <span className={styles.selectedRentLabel}>선택한 월세</span>
              <span className={styles.selectedRentVal}>{formatManUnit(monthlyRentMan)}</span>
            </div>

            <div className={styles.barContainer}>
              <input
                type="range"
                min={SLIDER_MIN}
                max={SLIDER_MAX}
                value={Math.min(SLIDER_MAX, Math.max(SLIDER_MIN, monthlyRentMan))}
                aria-label="월세 시뮬레이션 슬라이더"
                onChange={(e) =>
                  updateCategoryCondition('housing', {
                    monthlyRentMan: Number(e.target.value),
                  })
                }
              />
              <span
                className={styles.thresholdMarker}
                style={{ left: `${thresholdPercent}%` }}
                aria-hidden="true"
              />
            </div>

            <p
              className={cn(
                styles.compareHint,
                evaluation.isEligible && styles.compareHintPass,
              )}
            >
              {evaluation.isEligible
                ? '현재 월세로 주거비 기준을 충족해요.'
                : `월세를 ${evaluation.excessRentMan}만 원 낮추면 충족해요.`}
            </p>
          </div>
        </div>

        <p className={styles.ruleNote}>
          월세 60만 원 초과 시 보증금을 월세로 환산해 합계 90만 원 이하인지 비교해요.
          <br />
          (현재 보증금 환산월세 {evaluation.convertedDepositRentMan}만 원 + 월세 {monthlyRentMan}만
          원 = {evaluation.totalHousingCostMan}만 원)
        </p>
      </div>

      <div className={styles.footer}>
        {evaluation.isEligible ? (
          <Button fullWidth onClick={() => navigate('housing-result')}>
            충족 결과 확인하기
          </Button>
        ) : (
          <Button fullWidth onClick={handleApplyRecommendedRent}>
            월세 {formatManUnit(evaluation.maxAllowedRentMan)}으로 맞춰 보기
          </Button>
        )}
      </div>
    </section>
  )
}
