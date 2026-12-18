import { CATEGORY_SIM, isSimCategory, type SimCategory } from '@/entities/policy'
import { getInterestOption } from '@/entities/user-profile'
import { useAppState } from '@/features/app-flow'
import { cn, formatManWon } from '@/shared/lib'
import { Badge, Button, Mascot } from '@/shared/ui'
import { StepHeader } from '@/widgets/step-header'
import styles from './BenefitPreview.module.css'

interface CategoryPreviewCopy {
  banner: [string, string]
  bannerDesc: [string, string]
  fallbackAmount: string
  listTitle: string
  note: string
  badgeTone: 'primary' | 'mint' | 'neutral'
}

const PREVIEW_COPY: Record<SimCategory, CategoryPreviewCopy> = {
  job: {
    banner: ['매달 받는 수당부터', '면접 준비까지 있어요'],
    bannerDesc: ['취업 준비 중이라면', '구직활동 지원을 살펴보세요.'],
    fallbackAmount: '300만 원',
    listTitle: '내가 받을 수 있는 일자리 혜택',
    note: '구직활동 수당은 월 지급이며 최대 6개월까지예요.',
    badgeTone: 'primary',
  },
  education: {
    banner: ['응시료·수강비도', '돌려받을 수 있어요'],
    bannerDesc: ['휴학생·단기 알바 중에도', '영수증만 있으면 신청해요.'],
    fallbackAmount: '50만 원',
    listTitle: '내가 받을 수 있는 교육 혜택',
    note: '실비 환급 방식이라 낸 금액 한도 안에서 지급돼요.',
    badgeTone: 'mint',
  },
  finance: {
    banner: ['작게 모아도', '정부가 보태 줘요'],
    bannerDesc: ['적금 기여금과 문화 바우처를', '한 번에 확인해 보세요.'],
    fallbackAmount: '28.8만 원',
    listTitle: '내가 받을 수 있는 금융·복지 혜택',
    note: '소득 구간에 따라 가입 가능 여부가 달라져요.',
    badgeTone: 'neutral',
  },
  startup: {
    banner: ['아이디어 단계에도', '사업화 자금이 있어요'],
    bannerDesc: ['단계별 지원금과 공간 지원을', '미리 비교해 볼 수 있어요.'],
    fallbackAmount: '1,000만 원',
    listTitle: '내가 받을 수 있는 창업·참여 혜택',
    note: '모집 시기가 짧은 사업이 많아 일정 확인이 중요해요.',
    badgeTone: 'primary',
  },
}

export function CategoryPreviewPage() {
  const {
    profile,
    matchResult,
    matchSource,
    activeConditionCategory,
    selectPolicy,
    navigate,
    goBack,
  } = useAppState()

  const category: SimCategory = isSimCategory(activeConditionCategory)
    ? activeConditionCategory
    : 'job'
  const copy = PREVIEW_COPY[category]
  const interestOption = getInterestOption(category)
  const sim = CATEGORY_SIM[category]

  const categoryItems = matchResult.items.filter((item) =>
    interestOption.apiCategories.includes(item.policy.category),
  )
  const summary = matchResult.benefit_summary
  const potential = summary.potential
  const coverage = summary.coverage

  let headlineAmount: string
  if (matchSource === 'fallback') {
    // 예시 데이터는 합계가 양수여도 실제 금액으로 보여주지 않습니다.
    headlineAmount = '확인 불가'
  } else if (potential.period_total !== null && potential.period_total > 0) {
    headlineAmount = `${summary.includes_maximum_amounts ? '최대 ' : ''}${formatManWon(potential.period_total)}`
  } else if (potential.monthly_sum > 0) {
    headlineAmount = `${summary.includes_maximum_amounts ? '최대 ' : ''}월 ${formatManWon(potential.monthly_sum)}`
  } else if (potential.one_time_sum > 0) {
    headlineAmount = `${summary.includes_maximum_amounts ? '최대 ' : ''}${formatManWon(potential.one_time_sum)}`
  } else if (coverage?.status === 'unconfirmed') {
    headlineAmount = '공고 확인 필요'
  } else {
    headlineAmount = '0원'
  }

  const handleCheckConditions = () => {
    const primary =
      categoryItems.find((item) => item.policy.category === sim.primaryPolicyCategory) ??
      categoryItems[0]
    selectPolicy(primary ? primary.policy.id : sim.fallbackPolicyId)
    navigate('extra-conditions')
  }

  return (
    <section className={cn(styles.page, styles[`cat-${category}`])}>
      <StepHeader title="예상 혜택" onBack={goBack} />

      <div className={styles.content}>
        <div className={styles.badgeRow}>
          <Badge tone={copy.badgeTone}>{interestOption.label}</Badge>
        </div>

        <p className={styles.lead}>조건이 맞으면</p>
        <h1 className={cn(styles.bigAmount, styles.bigAmountCat)}>{headlineAmount}</h1>
        <p className={styles.metaLine}>
          만 {profile.age}세 · {profile.sido} {profile.sigungu} · {profile.education}
        </p>

        <div className={styles.summaryStrip} aria-label="지원금 합산 요약">
          <div className={styles.summaryRow}>
            <span>확정 월 지급 / 1회 지급</span>
            <span className={styles.summaryVal}>
              월 {formatManWon(summary.confirmed.monthly_sum)} · 1회{' '}
              {formatManWon(summary.confirmed.one_time_sum)}
            </span>
          </div>
          <div className={styles.summaryRow}>
            <span>추가 확인 포함 예상(월 / 1회)</span>
            <span className={styles.summaryVal}>
              월 {formatManWon(potential.monthly_sum)} · 1회{' '}
              {formatManWon(potential.one_time_sum)}
            </span>
          </div>
          {potential.period_total === null && (
            <div className={styles.summaryRow}>
              <span>전체 기간 총액</span>
              <span className={styles.summaryVal}>산정 불가</span>
            </div>
          )}
          {coverage?.message && (
            <div className={styles.summaryRow}>
              <span>{coverage.message}</span>
            </div>
          )}
        </div>

        <div className={cn(styles.bannerCard, styles.bannerCat)}>
          <div className={styles.bannerText}>
            <h2 className={styles.bannerTitle}>
              {copy.banner[0]}
              <br />
              {copy.banner[1]}
            </h2>
            <p className={styles.bannerDesc}>
              {copy.bannerDesc[0]}
              <br />
              {copy.bannerDesc[1]}
            </p>
          </div>
          <div className={styles.bannerMascotBox}>
            <Mascot variant="compact" />
          </div>
        </div>

        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>{copy.listTitle}</h2>
        </div>

        <div className={styles.exampleList}>
          {categoryItems.length === 0 && (
            <p className={styles.noteSub}>지금 조건에 맞는 예시가 없어요. 조건을 바꿔 보세요.</p>
          )}
          {categoryItems.slice(0, 3).map((item) => (
            <div key={item.policy.id} className={styles.exampleRow}>
              <div className={styles.exampleMain}>
                <p className={styles.exampleName}>{item.policy.name}</p>
                <p className={styles.exampleAmount}>{item.policy.benefit_amount}</p>
              </div>
              <Badge tone={item.match_status === 'eligible' ? 'success' : 'neutral'}>
                {item.match_status === 'eligible' ? '신청 가능' : '추가 확인'}
              </Badge>
            </div>
          ))}
        </div>

        <div className={styles.noteBlock}>
          <p className={styles.noteStrong}>{copy.note}</p>
          <p className={styles.noteSub}>
            {matchSource === 'fallback'
              ? '예시 데이터예요. 지원금은 확인 불가로 표시해요.'
              : '사업별 상한이며 실제 지급액은 달라질 수 있어요.'}
          </p>
        </div>
      </div>

      <div className={styles.footer}>
        <Button fullWidth onClick={handleCheckConditions}>
          {interestOption.label} 조건 확인하기
        </Button>
      </div>
    </section>
  )
}