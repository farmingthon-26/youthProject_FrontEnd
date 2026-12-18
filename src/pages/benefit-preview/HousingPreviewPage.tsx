import { useAppState } from '@/features/app-flow'
import { formatManWon } from '@/shared/lib'
import { Badge, Button, Mascot } from '@/shared/ui'
import { StepHeader } from '@/widgets/step-header'
import styles from './BenefitPreview.module.css'

export function HousingPreviewPage() {
  const { profile, matchResult, matchSource, setActiveConditionCategory, navigate, goBack } =
    useAppState()

  const handleCheckConditions = () => {
    setActiveConditionCategory('housing')
    navigate('extra-conditions')
  }

  const summary = matchResult.benefit_summary
  const potential = summary.potential
  const coverage = summary.coverage

  let headlineAmount: string
  if (matchSource === 'fallback') {
    // 예시 데이터는 합계가 양수여도 실제 금액으로 보여주지 않습니다.
    headlineAmount = '확인 불가'
  } else if (potential.period_total !== null && potential.period_total > 0) {
    headlineAmount = `${summary.includes_maximum_amounts ? '최대 ' : ''}${formatManWon(potential.period_total)}`
  } else if (potential.monthly_sum > 0) {
    headlineAmount = `${summary.includes_maximum_amounts ? '최대 ' : ''}월 ${formatManWon(potential.monthly_sum)}`
  } else if (potential.one_time_sum > 0) {
    headlineAmount = `${summary.includes_maximum_amounts ? '최대 ' : ''}${formatManWon(potential.one_time_sum)}`
  } else if (coverage?.status === 'unconfirmed') {
    headlineAmount = '공고 확인 필요'
  } else {
    headlineAmount = '0원'
  }

  return (
    <section className={styles.page}>
      <StepHeader title="예상 혜택" onBack={goBack} />

      <div className={styles.content}>
        <div className={styles.badgeRow}>
          <Badge tone="primary">주거</Badge>
        </div>

        <p className={styles.lead}>조건이 맞으면</p>
        <h1 className={styles.bigAmount}>{headlineAmount}</h1>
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
              월 {formatManWon(potential.monthly_sum)} · 1회{' '}
              {formatManWon(potential.one_time_sum)}
            </span>
          </div>
          {potential.period_total === null && (
            <div className={styles.summaryRow}>
              <span>전체 기간 총액</span>
              <span className={styles.summaryVal}>산정 불가</span>
            </div>
          )}
          {coverage?.message && (
            <div className={styles.summaryRow}>
              <span>{coverage.message}</span>
            </div>
          )}
        </div>

        <div className={styles.bannerCard}>
          <div className={styles.bannerText}>
            <h2 className={styles.bannerTitle}>
              월세를 1만 원만
              <br />
              낮추면 어떨까요?
            </h2>
            <p className={styles.bannerDesc}>
              계약 전에도 조건을
              <br />
              비교할 수 있어요.
            </p>
          </div>
          <div className={styles.bannerMascotBox}>
            <Mascot variant="compact" />
          </div>
        </div>

        <div className={styles.noteBlock}>
          <p className={styles.noteStrong}>
            {matchResult.data_notice ?? '상위 추천 주거 정책 기준 예상 지원금'}
          </p>
          <p className={styles.noteSub}>
            {matchSource === 'fallback'
              ? '예시 데이터예요. 지원금은 확인 불가로 표시해요.'
              : summary.notice}
          </p>
        </div>
      </div>

      <div className={styles.footer}>
        <Button fullWidth onClick={handleCheckConditions}>
          내 조건 확인하기
        </Button>
      </div>
    </section>
  )
}
