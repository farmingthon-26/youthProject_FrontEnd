import type { ReactNode } from 'react'
import { cn } from '@/shared/lib'
import styles from './Badge.module.css'

interface BadgeProps {
  tone?: 'primary' | 'mint' | 'success' | 'danger' | 'neutral'
  className?: string
  children: ReactNode
}

export function Badge({ tone = 'primary', className, children }: BadgeProps) {
  return <span className={cn(styles.badge, styles[tone], className)}>{children}</span>
}
