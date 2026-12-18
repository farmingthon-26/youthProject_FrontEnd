import { BatteryFull, ChevronDown, Signal, Wifi } from 'lucide-react'
import type { ReactNode } from 'react'
import { SCREEN_CATALOG, type ScreenId } from '@/features/app-flow'
import styles from './AppShell.module.css'

interface AppShellProps {
  screen: ScreenId
  onSelectScreen: (next: ScreenId) => void
  onReset: () => void
  children: ReactNode
}

export function AppShell({ screen, onSelectScreen, onReset, children }: AppShellProps) {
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
              value={screen}
              onChange={(e) => onSelectScreen(e.target.value as ScreenId)}
            >
              {SCREEN_CATALOG.map((item) => (
                <option key={item.id} value={item.id}>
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
          <div className={styles.statusBar} aria-hidden="true">
            <span>9:41</span>
            <span className={styles.statusIcons}>
              <Signal size={14} />
              <Wifi size={14} />
              <BatteryFull size={16} />
            </span>
          </div>

          <div className={styles.screenBody}>{children}</div>

          <div className={styles.homeIndicator} aria-hidden="true">
            <span className={styles.homeBar} />
          </div>
        </div>
      </main>
    </div>
  )
}
