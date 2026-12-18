import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib'
import styles from './StepHeader.module.css'

interface StepHeaderProps {
  title: string
  onBack?: () => void
  rightSlot?: ReactNode
  totalSteps?: number
  currentStep?: number
}

export function StepHeader({
  title,
  onBack,
  rightSlot,
  totalSteps,
  currentStep = 0,
}: StepHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.topRow}>
        <div className={styles.side}>
          {onBack && (
            <button
              type="button"
              className={styles.iconBtn}
              onClick={onBack}
              aria-label="이전 화면으로 이동"
            >
              <ChevronLeft size={22} />
            </button>
          )}
        </div>
        <span className={styles.title}>{title}</span>
        <div className={cn(styles.side, styles.sideRight)}>{rightSlot}</div>
      </div>

      {totalSteps && totalSteps > 0 && (
        <div className={styles.progressTrack} aria-label={`${currentStep} / ${totalSteps} 단계`}>
          {Array.from({ length: totalSteps }).map((_, idx) => (
            <span
              key={idx}
              className={cn(styles.segment, idx < currentStep && styles.segmentActive)}
            />
          ))}
        </div>
      )}
    </header>
  )
}
