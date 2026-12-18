import { getInterestOption, getStatusLabel } from '@/entities/user-profile'
import { useAppState } from '@/features/app-flow'
import { formatManWon } from '@/shared/lib'
import { Badge, Button, Mascot } from '@/shared/ui'
import { StepHeader } from '@/widgets/step-header'
import styles from './BenefitPreview.module.css'

export function CategoryPreviewPage() {
  const {
    profile,
    matchResult,
    setActiveConditionCategory,
    navigate,
    goBack,
  } = useAppState()

  const interestOption = getInterestOption(profile.interest)
  const categoryItems = matchResult.items.filter((item) => item.interest_match)
  const categoryTotalWon = categoryItems.reduce(
    (sum, item) => sum + (item.benefit_calc.total_amount ?? 0),
    0,
  )
  const headlineAmount = categoryTotalWon > 0 ? formatManWon(categoryTotalWon) : '50만 원'
  const badgeTone = profile.interest === 'education' ? 'mint' : 'primary'

  const handleCheckConditions = () => {
    const nextCat = profile.interest === 'all' ? 'housing' : profile.interest
    setActiveConditionCategory(nextCat)
    navigate('condition-step-1')
  }

  return (
    <section className={styles.page}>
      <StepHeader title="예상 혜택" onBack={goBack} />

      <div className={styles.content}>
        <div className={styles.badgeRow}>
          <Badge tone={badgeTone}>{interestOption.label}</Badge>
        </div>

        <p className={styles.lead}>조건이 맞으면 최대</p>
        <h1 className={styles.bigAmount}>{headlineAmount}</h1>
        <p className={styles.metaLine}>
          만 {profile.age}세 · {profile.sido} {profile.sigungu} · {getStatusLabel(profile.status)}
        </p>

        <div className={styles.bannerCard}>
          <div className={styles.bannerText}>
            <h2 className={styles.bannerTitle}>
              27.3월에 조건이
              <br />
              맞으면 이런 것도
              <br />
              있어요
            </h2>
            <p className={styles.bannerDesc}>
              선택한 분야의 예시를
              <br />
              확인할 수 있어요.
            </p>
          </div>
          <div className={styles.bannerMascotBox}>
            <Mascot variant="compact" />
          </div>
        </div>

        <div className={styles.bannerCardMuted}>
          <div className={styles.bannerText}>
            <h2 className={styles.bannerTitle}>
              27.3월에 조건이
              <br />
              맞으면 이런 것도
              <br />
              있어요
            </h2>
          </div>
          <div className={styles.bannerMascotBox}>
            <Mascot variant="compact" />
          </div>
        </div>

        <div className={styles.noteBlock}>
          <p className={styles.noteStrong}>
            {categoryItems[0]?.policy.name ?? `${interestOption.label} · 가상 정책 예시`}
          </p>
          <p className={styles.noteSub}>사업별 상한이며 실제 지급액은 달라질 수 있어요.</p>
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
