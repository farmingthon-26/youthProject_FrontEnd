import styles from './BrandLogo.module.css'

export function BrandLogo() {
  return (
    <div className={styles.brand}>
      <span className={styles.badge}>26</span>
      <span className={styles.text}>청춘</span>
      <svg
        className={styles.sparkle}
        width="14"
        height="14"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M8 0.5L9.8 6.2L15.5 8L9.8 9.8L8 15.5L6.2 9.8L0.5 8L6.2 6.2L8 0.5Z"
          fill="#FBBF24"
        />
      </svg>
    </div>
  )
}
