import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'
import {
  findCatalogKey,
  SCREEN_CATALOG,
  type CategoryKey,
  type ScreenId,
} from '@/features/app-flow'
import styles from './AppShell.module.css'

interface AppShellProps {
  screen: ScreenId
  category: CategoryKey
  onSelectScreen: (next: ScreenId, category?: CategoryKey) => void
  onReset: () => void
  children: ReactNode
}

export function AppShell({ screen, category, onSelectScreen, onReset, children }: AppShellProps) {
  return (
    <div className={styles.viewport}>
      <aside className={styles.desktopAside} aria-label="26청춘 데스크톱 안내 패널">
        <p className={styles.asideCaption}>26조 &nbsp;/&nbsp; 모바일 시안</p>
        <h1 className={styles.asideTitle}>26청춘</h1>
        <p className={styles.asideDesc}>
          집을 계약하기 전에 월세를 바꿔 보세요.
          <br />
          어떤 조건에서 지원 기준을 충족하는지
          <br />
          확인할 수 있어요.
        </p>

        <div className={styles.controlGroup}>
          <label htmlFor="desktop-screen-jump" className={styles.controlLabel}>
            화면 바로 보기
          </label>
          <div className={styles.selectWrapper}>
            <select
              id="desktop-screen-jump"
              className={styles.select}
              value={findCatalogKey(screen, category)}
              onChange={(e) => {
                const target = SCREEN_CATALOG.find((item) => item.key === e.target.value)
                if (target) onSelectScreen(target.id, target.category)
              }}
            >
              {SCREEN_CATALOG.map((item) => (
                <option key={item.key} value={item.key}>
                  {item.label}
                </option>
              ))}
            </select>
            <ChevronDown size={16} className={styles.selectIcon} />
          </div>

          <button type="button" className={styles.resetBtn} onClick={onReset}>
            처음부터 다시 시작
          </button>
        </div>

        <p className={styles.asideFootnote}>
          서울시 2026년 주거비 기준을 적용한 시연입니다.
          <br />
          다른 분야의 정책과 금액은 가상 예시입니다.
        </p>
      </aside>

      <main className={styles.phoneStage}>
        <div className={styles.phoneFrame}>
          <div className={styles.screenBody}>{children}</div>
        </div>
      </main>
    </div>
  )
}
