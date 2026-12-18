import { useState } from 'react'
import { FEATURED_CARD_NEWS } from '@/entities/policy'
import { getInterestOption } from '@/entities/user-profile'
import { useAppState } from '@/features/app-flow'
import { cn, formatManWon } from '@/shared/lib'
import { Button } from '@/shared/ui'
import { StepHeader } from '@/widgets/step-header'
import styles from './BenefitPreview.module.css'

export function AllBenefitsPreviewPage() {
  const {
    profile,
    matchResult,
    matchSource,
    setActiveConditionCategory,
    selectPolicy,
    navigate,
    goBack,
  } = useAppState()

  const summary = matchResult.benefit_summary
  const potential = summary.potential
  const potentialTotal = potential.period_total
  const coverage = summary.coverage

  let displayHeadlineAmount: string
  if (matchSource === 'fallback') {
    // 예시 데이터는 합계가 양수여도 실제 금액으로 보여주지 않습니다.
    displayHeadlineAmount = '확인 불가'
  } else if (potentialTotal !== null && potentialTotal > 0) {
    displayHeadlineAmount = `${summary.includes_maximum_amounts ? '최대 ' : ''}${formatManWon(potentialTotal)}`
  } else if (potential.monthly_sum > 0) {
    displayHeadlineAmount = `${summary.includes_maximum_amounts ? '최대 ' : ''}월 ${formatManWon(potential.monthly_sum)}`
  } else if (potential.one_time_sum > 0) {
    displayHeadlineAmount = `${summary.includes_maximum_amounts ? '최대 ' : ''}${formatManWon(potential.one_time_sum)}`
  } else if (coverage?.status === 'unconfirmed') {
    displayHeadlineAmount = '공고 확인 필요'
  } else {
    displayHeadlineAmount = '0원'
  }

  const [selectedCardId, setSelectedCardId] = useState(FEATURED_CARD_NEWS[0].id)
  const selectedCard =
    FEATURED_CARD_NEWS.find((card) => card.id === selectedCardId) ?? FEATURED_CARD_NEWS[0]
  const selectedLabel = getInterestOption(selectedCard.categoryKey).label

  const handleContinue = () => {
    selectPolicy(selectedCard.policyId)
    setActiveConditionCategory(selectedCard.categoryKey)
    navigate('extra-conditions')
  }

  return (
    <section className={styles.page}>
      <StepHeader title="전체 혜택" onBack={goBack} />

      <div className={styles.content}>
        <p className={styles.leadMuted}>후보 혜택을 모두 합하면</p>
        <h1 className={styles.bigAmount}>{displayHeadlineAmount}</h1>
        <p className={styles.metaLine}>
          만 {profile.age}세 · {profile.sido} {profile.sigungu} · {profile.education}
        </p>

        <div className={styles.summaryStrip} aria-label="지원금 합산 요약">
          <div className={styles.summaryRow}>
            <span>확정 월 지급 / 1회 지급</span>
            <span className={styles.summaryVal}>
              월 {formatManWon(summary.confirmed.monthly_sum)} · 1회{' '}
              {formatManWon(summary.confirmed.one_time_sum)}
            </span>
          </div>
          <div className={styles.summaryRow}>
            <span>추가 확인 포함 예상(월 / 1회)</span>
            <span className={styles.summaryVal}>
              월 {formatManWon(summary.potential.monthly_sum)} · 1회{' '}
              {formatManWon(summary.potential.one_time_sum)}
            </span>
          </div>
          {summary.potential.period_total === null && (
            <div className={styles.summaryRow}>
              <span>전체 기간 총액</span>
              <span className={styles.summaryVal}>산정 불가</span>
            </div>
          )}
          {summary.coverage?.message && (
            <div className={styles.summaryRow}>
              <span>{summary.coverage.message}</span>
            </div>
          )}
        </div>

        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>핵심만 담은 혜택 카드 뉴스</h2>
          <button
            type="button"
            className={styles.textBtn}
            onClick={() => navigate('policy-detail')}
          >
            전체 보기
          </button>
        </div>

        <div className={styles.carousel}>
          {FEATURED_CARD_NEWS.map((card) => (
            <button
              key={card.id}
              type="button"
              className={cn(styles.newsCard, card.id === selectedCardId && styles.newsCardSelected)}
              aria-pressed={card.id === selectedCardId}
              onClick={() => setSelectedCardId(card.id)}
            >
              <div className={styles.newsTop}>
                <span>{card.number}</span>
                <span>{card.slides}</span>
              </div>
              <p className={styles.newsTitle}>{card.title}</p>
              <span className={styles.newsTag}>{getInterestOption(card.categoryKey).label}</span>
              <span className={styles.newsAmount}>{card.highlightAmount}</span>
            </button>
          ))}
        </div>

        <p className={styles.centerHint}>카드를 눌러 궁금한 분야를 골라 보세요.</p>
      </div>

      <div className={styles.footer}>
        <Button fullWidth onClick={handleContinue}>
          {selectedLabel} 조건부터 확인하기
        </Button>
      </div>
    </section>
  )
}
