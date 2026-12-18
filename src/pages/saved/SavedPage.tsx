import { Bookmark } from 'lucide-react'
import { SHOWCASE_SEOUL_RENT_POLICY } from '@/entities/policy'
import { useAppState } from '@/features/app-flow'
import { Badge, Button } from '@/shared/ui'
import { StepHeader } from '@/widgets/step-header'
import styles from './SavedPage.module.css'

export function SavedPage() {
  const {
    savedPolicyIds,
    matchResult,
    toggleSavePolicy,
    selectPolicy,
    navigate,
    goBack,
  } = useAppState()

  const savedPolicies = savedPolicyIds
    .map((id) => {
      const fromMatch = matchResult.items.find((item) => item.policy.id === id)?.policy
      if (fromMatch) return fromMatch
      if (id === SHOWCASE_SEOUL_RENT_POLICY.id) return SHOWCASE_SEOUL_RENT_POLICY
      return null
    })
    .filter((p): p is NonNullable<typeof p> => p !== null)

  return (
    <section className={styles.page}>
      <StepHeader title="저장한 혜택" onBack={goBack} />

      <div className={styles.content}>
        <h1 className={styles.title}>저장한 혜택</h1>
        <p className={styles.subtitle}>관심 있는 정책을 모아두고 신청 시기를 놓치지 마세요.</p>

        {savedPolicies.length === 0 ? (
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon}>
              <Bookmark size={26} />
            </span>
            <p className={styles.emptyTitle}>아직 저장한 혜택이 없어요</p>
            <p className={styles.emptyDesc}>
              내게 맞는 혜택을 찾고 북마크를 눌러
              <br />
              체크리스트와 함께 관리해 보세요.
            </p>
          </div>
        ) : (
          <div className={styles.list}>
            {savedPolicies.map((policy) => (
              <div key={policy.id} className={styles.card}>
                <div className={styles.cardTop}>
                  <Badge tone="primary">{policy.category}</Badge>
                  <button
                    type="button"
                    className={styles.removeBtn}
                    onClick={() => toggleSavePolicy(policy.id)}
                    aria-label={`${policy.name} 저장 해제`}
                  >
                    <Bookmark size={18} fill="currentColor" />
                  </button>
                </div>
                <p className={styles.cardTitle}>{policy.name}</p>
                <p className={styles.cardAmount}>{policy.benefit_amount}</p>
                <div className={styles.cardActions}>
                  <Button
                    size="md"
                    variant="soft"
                    fullWidth
                    onClick={() => {
                      selectPolicy(policy.id)
                      navigate('policy-detail')
                    }}
                  >
                    상세 보기
                  </Button>
                  <Button
                    size="md"
                    variant="secondary"
                    fullWidth
                    onClick={() => {
                      selectPolicy(policy.id)
                      navigate('checklist')
                    }}
                  >
                    준비 체크리스트
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={styles.footer}>
        <Button fullWidth onClick={() => navigate('home')}>
          홈으로 돌아가기
        </Button>
      </div>
    </section>
  )
}
