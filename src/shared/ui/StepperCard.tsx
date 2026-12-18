import { Minus, Plus } from 'lucide-react'
import styles from './StepperCard.module.css'

interface StepperCardProps {
  label: string
  valueText: string
  onDecrement: () => void
  onIncrement: () => void
  disableDecrement?: boolean
  disableIncrement?: boolean
}

export function StepperCard({
  label,
  valueText,
  onDecrement,
  onIncrement,
  disableDecrement = false,
  disableIncrement = false,
}: StepperCardProps) {
  return (
    <div className={styles.card}>
      <p className={styles.label}>{label}</p>
      <div className={styles.row}>
        <button
          type="button"
          className={styles.stepBtn}
          onClick={onDecrement}
          disabled={disableDecrement}
          aria-label={`${label} 감소`}
        >
          <Minus size={18} strokeWidth={2.5} />
        </button>
        <span className={styles.value}>{valueText}</span>
        <button
          type="button"
          className={styles.stepBtn}
          onClick={onIncrement}
          disabled={disableIncrement}
          aria-label={`${label} 증가`}
        >
          <Plus size={18} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  )
}
