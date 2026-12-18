import { useEffect, useState } from 'react'
import { buildRecommendRequestFromProfile, type MatchedPolicy, type RecommendResponse } from '@/entities/match'
import { useAppState } from '@/features/app-flow'
import { apiRequest } from '@/shared/api'
import { cn } from '@/shared/lib'
import { Badge, Button, Mascot } from '@/shared/ui'
import { StepHeader } from '@/widgets/step-header'
import styles from './FutureBenefitsPage.module.css'

const FUTURE_PAGE_SIZE = 2

type FutureState =
  | { status: 'loading' }
  | { status: 'ready'; items: MatchedPolicy[]; upcomingCount: number }
  | { status: 'error' }

export function FutureBenefitsPage() {
  const { profile, matchResult, selectedMatchedPolicy, navigate, goBack } = useAppState()
  const [future, setFuture] = useState<FutureState>({ status: 'loading' })

  useEffect(() => {
    let active = true

    async function loadFuturePolicies() {
      try {
        const base = buildRecommendRequestFromProfile(profile)
        // 미래 정책(upcoming)은 추천 목록의 뒤쪽에 위치하므로 개수만 먼저 확인합니다.
        const probe = await apiRequest<RecommendResponse>('/api/recommend', {
          method: 'POST',
          body: JSON.stringify({ ...base, explain: false, limit: 1, offset: 0 }),
        })
        const upcomingCount = probe.upcoming_count

        if (upcomingCount === 0) {
          if (active) setFuture({ status: 'ready', items: [], upcomingCount: 0 })
          return
        }

        const page = await apiRequest<RecommendResponse>('/api/recommend', {
          method: 'POST',
          body: JSON.stringify({
            ...base,
            explain: false,
            limit: FUTURE_PAGE_SIZE,
            offset: Math.max(0, probe.total - upcomingCount),
          }),
        })
        if (active) {
          setFuture({
            status: 'ready',
            items: page.items.slice(0, FUTURE_PAGE_SIZE),
            upcomingCount,
          })
        }
      } catch {
        if (active) setFuture({ status: 'error' })
      }
    }

    void loadFuturePolicies()
    return () => {
      active = false
    }
  }, [profile])

  // 백엔드가 꺼져 있을 때는 기존 추천 목록에서 선택하지 않은 정책으로 대체합니다.
  const selectedId = selectedMatchedPolicy.policy.id
  const fallbackItems = matchResult.items
    .filter((item) => item.policy.id !== selectedId)
    .slice(0, FUTURE_PAGE_SIZE)
  const isFallback = future.status === 'error'
  const cards =
    future.status === 'ready' ? future.items : future.status === 'error' ? fallbackItems : []
  const headline =
    future.status === 'loading'
      ? '확인 중'
      : `${future.status === 'ready' ? future.upcomingCount : cards.length}건`

  return (
    <section className={styles.page}>
      <StepHeader title="미래 혜택" onBack={goBack} />

      <div className={styles.content}>
        <div className={styles.badgeRow}>
          <Badge tone="mint">{selectedMatchedPolicy.policy.category}</Badge>
        </div>

        <p className={styles.lead}>앞으로 열리는 혜택</p>
        <h1 className={styles.bigAmount}>{headline}</h1>
        <p className={styles.metaLine}>
          만 {profile.age}세 · {profile.sido} {profile.sigungu} · {profile.education}
        </p>

        <div className={styles.cardStack}>
          {cards.length === 0 && (
            <p className={styles.metaLine}>
              {future.status === 'loading'
                ? '미래 혜택을 불러오는 중이에요.'
                : '지금 확인할 수 있는 미래 혜택이 없어요.'}
            </p>
          )}
          {cards.map((item, index) => (
            <div key={item.policy.id} className={cn(styles.card, index === 1 && styles.cardMuted)}>
              <div className={styles.cardText}>
                <h2 className={styles.cardTitle}>{item.policy.name}</h2>
                <p className={styles.cardDesc}>
                  {isFallback
                    ? `${item.policy.category} · 지원금 확인 불가`
                    : `${item.policy.category} · ${item.policy.benefit_amount}`}
                </p>
              </div>
              <div className={styles.mascotBox}>
                <Mascot variant="compact" />
              </div>
            </div>
          ))}
        </div>

        <div className={styles.noteBlock}>
          <p className={styles.noteStrong}>
            {isFallback
              ? '예시 데이터예요. 미래 혜택 정보를 불러오지 못해 지원금은 확인 불가로 표시해요.'
              : matchResult.notice}
          </p>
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
