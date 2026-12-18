import { CheckCircle2, ChevronRight } from 'lucide-react'
import { useAppState } from '@/features/app-flow'
import { cn } from '@/shared/lib'
import { Button } from '@/shared/ui'
import { StepHeader } from '@/widgets/step-header'
import styles from './ChecklistPage.module.css'

export function ChecklistPage() {
  const {
    selectedMatchedPolicy,
    getChecklistItems,
    checkedIndicesByPolicy,
    toggleChecklistItem,
    isPolicySaved,
    toggleSavePolicy,
    navigate,
    goBack,
  } = useAppState()

  const { policy } = selectedMatchedPolicy
  const items = getChecklistItems(policy)
  const checkedIndices = checkedIndicesByPolicy[policy.id] ?? []
  const progressPercent = items.length > 0 ? Math.round((checkedIndices.length / items.length) * 100) : 0

  const handleSaveAndFinish = () => {
    if (!isPolicySaved(policy.id)) {
      toggleSavePolicy(policy.id)
    }
    navigate('saved')
  }

  return (
    <section className={styles.page}>
      <StepHeader title="신청 준비" onBack={goBack} />

      <div className={styles.content}>
        <h1 className={styles.title}>
          미리 준비하면
          <br />
          놓치지 않아요
        </h1>
        <p className={styles.subtitle}>{policy.name} · 준비 예시</p>

        <div className={styles.progressCard}>
          <div className={styles.progressTop}>
            <span>준비한 항목</span>
            <span>
              {checkedIndices.length} / {items.length}
            </span>
          </div>
          <div className={styles.progressTrack}>
            <div className={styles.progressFill} style={{ width: `${progressPercent}%` }} />
          </div>
        </div>

        <div className={styles.list}>
          {items.map((label, idx) => {
            const isChecked = checkedIndices.includes(idx)
            return (
              <button
                key={label}
                type="button"
                className={cn(styles.item, isChecked && styles.itemChecked)}
                onClick={() => toggleChecklistItem(policy.id, idx)}
                aria-pressed={isChecked}
              >
                <span className={styles.itemText}>{label}</span>
                {isChecked ? (
                  <CheckCircle2 size={20} className={styles.checkIcon} />
                ) : (
                  <ChevronRight size={18} className={styles.chevron} />
                )}
              </button>
            )
          })}
        </div>

        <p className={styles.footnote}>추가 서류는 해당 모집 공고에서 확인하세요.</p>
      </div>

      <div className={styles.footer}>
        <Button fullWidth onClick={handleSaveAndFinish}>
          혜택 저장하고 마치기
        </Button>
      </div>
    </section>
  )
}
