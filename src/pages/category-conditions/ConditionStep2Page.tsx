import { Calculator } from 'lucide-react'
import { evaluateSeoulRentRule } from '@/entities/policy'
import { getInterestOption } from '@/entities/user-profile'
import { useAppState } from '@/features/app-flow'
import { cn, formatManUnit } from '@/shared/lib'
import { Badge, Button, StepperCard } from '@/shared/ui'
import { StepHeader } from '@/widgets/step-header'
import styles from './CategoryConditions.module.css'

export function ConditionStep2Page() {
  const {
    activeConditionCategory,
    profile,
    updateCategoryCondition,
    matchResult,
    selectPolicy,
    navigate,
    goBack,
  } = useAppState()

  if (activeConditionCategory === 'housing') {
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

  const interestOption = getInterestOption(activeConditionCategory)
  const filtered = matchResult.items.filter((item) =>
    interestOption.apiCategories.includes(item.policy.category),
  )
  const displayItems = filtered.length > 0 ? filtered : matchResult.items

  return (
    <section className={styles.page}>
      <StepHeader
        title={`${interestOption.label} 결과`}
        onBack={goBack}
        totalSteps={6}
        currentStep={6}
      />

      <div className={styles.content}>
        <h1 className={styles.title}>
          조건에 맞는 혜택을
          <br />
          찾았어요
        </h1>
        <p className={styles.subtitle}>항목을 눌러 AI 쉬운 설명과 준비 서류를 확인해 보세요.</p>

        <div className={styles.policyList}>
          {displayItems.map((item) => (
            <button
              key={item.policy.id}
              type="button"
              className={styles.policyCard}
              onClick={() => {
                selectPolicy(item.policy.id)
                navigate('policy-detail')
              }}
            >
              <div className={styles.policyCardTop}>
                <Badge tone={item.match_status === 'eligible' ? 'success' : 'primary'}>
                  {item.match_status === 'eligible' ? '신청 가능' : '추가 확인 필요'}
                </Badge>
                <span className={styles.policyMeta}>{item.policy.region}</span>
              </div>
              <p className={styles.policyName}>{item.policy.name}</p>
              <p className={styles.policyAmount}>{item.policy.benefit_amount}</p>
              <p className={styles.policyMeta}>{item.reason}</p>
            </button>
          ))}
        </div>
      </div>

      <div className={styles.footer}>
        <Button
          fullWidth
          onClick={() => {
            if (displayItems[0]) {
              selectPolicy(displayItems[0].policy.id)
            }
            navigate('policy-detail')
          }}
        >
          대표 정책 상세 보기
        </Button>
      </div>
    </section>
  )
}
