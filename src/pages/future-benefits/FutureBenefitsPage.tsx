import { useAppState } from '@/features/app-flow'
import { getStatusLabel } from '@/entities/user-profile'
import { cn, formatManWon } from '@/shared/lib'
import { Badge, Button, Mascot } from '@/shared/ui'
import { StepHeader } from '@/widgets/step-header'
import styles from './FutureBenefitsPage.module.css'

const FALLBACK_AMOUNT = '50만 원'

export function FutureBenefitsPage() {
  const { profile, matchResult, selectedMatchedPolicy, navigate, goBack } = useAppState()

  const selectedId = selectedMatchedPolicy.policy.id
  const futureItems = matchResult.items.filter((item) => item.policy.id !== selectedId)
  const futureTotal = futureItems.reduce((sum, item) => sum + (item.benefit_calc.total_amount ?? 0), 0)
  const headlineAmount = futureTotal > 0 ? formatManWon(futureTotal) : FALLBACK_AMOUNT
  const cards = futureItems.slice(0, 2)
  const note = cards[0]?.policy.name ?? selectedMatchedPolicy.policy.name

  return (
    <section className={styles.page}>
      <StepHeader title="미래 혜택" onBack={goBack} />

      <div className={styles.content}>
        <div className={styles.badgeRow}>
          <Badge tone="mint">{selectedMatchedPolicy.policy.category}</Badge>
        </div>

        <p className={styles.lead}>조건이 맞으면 최대</p>
        <h1 className={styles.bigAmount}>{headlineAmount}</h1>
        <p className={styles.metaLine}>
          만 {profile.age}세 · {profile.sido} {profile.sigungu} · {getStatusLabel(profile.status)}
        </p>

        <div className={styles.cardStack}>
          {[0, 1].map((index) => {
            const item = cards[index]
            return (
              <div key={index} className={cn(styles.card, index === 1 && styles.cardMuted)}>
                <div className={styles.cardText}>
                  <h2 className={styles.cardTitle}>
                    27.3월에 조건이
                    <br />
                    맞으면 이런 것도
                    <br />
                    있어요
                  </h2>
                  {index === 0 && (
                    <p className={styles.cardDesc}>
                      {item
                        ? `${item.policy.name} · ${item.policy.benefit_amount}`
                        : '선택한 분야의 예시를 확인할 수 있어요.'}
                    </p>
                  )}
                </div>
                <div className={styles.mascotBox}>
                  <Mascot variant="compact" />
                </div>
              </div>
            )
          })}
        </div>

        <div className={styles.noteBlock}>
          <p className={styles.noteStrong}>{note} · 가상 정책 예시</p>
          <p className={styles.noteSub}>사업별 상한이며 실제 지급액은 달라질 수 있어요.</p>
        </div>
      </div>

      <div className={styles.footer}>
        <Button fullWidth onClick={() => navigate('home')}>
          마치기
        </Button>
      </div>
    </section>
  )
}
