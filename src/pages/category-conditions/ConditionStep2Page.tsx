import { Calculator } from 'lucide-react'
import { evaluateSeoulRentRule } from '@/entities/policy'
import { useAppState } from '@/features/app-flow'
import { cn, formatManUnit } from '@/shared/lib'
import { Button, StepperCard } from '@/shared/ui'
import { StepHeader } from '@/widgets/step-header'
import styles from './CategoryConditions.module.css'

export function ConditionStep2Page() {
  const { profile, updateCategoryCondition, navigate, goBack } = useAppState()

  const { depositMan, monthlyRentMan } = profile.conditions.housing
  const evaluation = evaluateSeoulRentRule(depositMan, monthlyRentMan)

  return (
    <section className={styles.page}>
      <StepHeader title="주거 조건" onBack={goBack} totalSteps={6} currentStep={6} />

      <div className={styles.content}>
        <h1 className={styles.title}>
          알아보는 집의
          <br />
          보증금과 월세는요?
        </h1>
        <p className={styles.subtitle}>관리비를 제외한 금액으로 알려 주세요.</p>

        <div className={styles.stepperStack}>
          <StepperCard
            label="보증금 · 500만 원씩"
            valueText={formatManUnit(depositMan)}
            onDecrement={() =>
              updateCategoryCondition('housing', {
                depositMan: Math.max(0, depositMan - 500),
              })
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

          <div className={styles.statusCard}>
            <div>
              <p className={styles.statusCardLabel}>주거비 기준으로 본 지원 상한</p>
              <p
                className={cn(
                  styles.statusCardValue,
                  evaluation.isEligible && styles.statusCardValuePass,
                )}
              >
                {evaluation.isEligible ? '주거비 기준 충족' : '현재 기준 초과'}
              </p>
            </div>
            <span className={styles.statusIcon} aria-hidden="true">
              <Calculator size={20} />
            </span>
          </div>
        </div>

        <p className={styles.captionCenter}>서울시 청년월세지원 · 2026년 공고 기준</p>
      </div>

      <div className={styles.footer}>
        <Button fullWidth onClick={() => navigate('housing-result')}>
          내 결과 보기
        </Button>
      </div>
    </section>
  )
}