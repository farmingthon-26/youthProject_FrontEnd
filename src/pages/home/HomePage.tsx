import { ArrowRight, Bookmark } from 'lucide-react'
import { useAppState } from '@/features/app-flow'
import { BrandLogo, Button, Mascot } from '@/shared/ui'
import styles from './HomePage.module.css'

export function HomePage() {
  const { navigate, savedPolicyIds } = useAppState()

  return (
    <section className={styles.page}>
      <header className={styles.topBar}>
        <BrandLogo />
        <button
          type="button"
          className={styles.bookmarkBtn}
          onClick={() => navigate('saved')}
          aria-label="저장한 혜택 보기"
        >
          <Bookmark size={21} />
          {savedPolicyIds.length > 0 && (
            <span className={styles.bookmarkDot}>{savedPolicyIds.length}</span>
          )}
        </button>
      </header>

      <div className={styles.hero}>
        <h1 className={styles.headline}>
          내가 놓친 혜택,
          <br />
          <span className={styles.headlineAccent}>얼마나 될까?</span>
        </h1>
        <p className={styles.subtitle}>몇 가지 질문으로 내게 맞는 지원금 찾기</p>

        <div className={styles.mascotWrap}>
          <Mascot variant="hero" />
        </div>

        <div className={styles.chips}>
          <span className={styles.chip}>가입 없이</span>
          <span className={styles.chip}>약 1분 소요</span>
        </div>
        <p className={styles.footnote}>시연용 예시 · 답변은 기기에 저장되지 않아요</p>
      </div>

      <div className={styles.footer}>
        <Button fullWidth onClick={() => navigate('interest')}>
          내 혜택 찾기
          <ArrowRight size={18} />
        </Button>
      </div>
    </section>
  )
}
