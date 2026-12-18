import { useAppState } from '@/features/app-flow'
import { Badge, Button, Mascot } from '@/shared/ui'
import { StepHeader } from '@/widgets/step-header'
import styles from './BenefitPreview.module.css'

export function HousingPreviewPage() {
  const { profile, matchResult, setActiveConditionCategory, navigate, goBack } = useAppState()

  const handleCheckConditions = () => {
    setActiveConditionCategory('housing')
    navigate('extra-conditions')
  }

  const coverageMessage = matchResult.benefit_summary.coverage?.message

  return (
    <section className={styles.page}>
      <StepHeader title="예상 혜택" onBack={goBack} />

      <div className={styles.content}>
        <div className={styles.badgeRow}>
          <Badge tone="primary">주거</Badge>
        </div>

        <p className={styles.lead}>조건이 맞으면 최대</p>
        <h1 className={styles.bigAmount}>240만 원</h1>
        <p className={styles.metaLine}>
          만 {profile.age}세 · {profile.sido} {profile.sigungu} · {profile.education}
        </p>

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
          <p className={styles.noteStrong}>서울시 청년월세지원 기준 · 월 20만 원 × 12개월</p>
          <p className={styles.noteSub}>
            {coverageMessage ?? '사업별 상한이며 실제 지급액은 달라질 수 있어요.'}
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
