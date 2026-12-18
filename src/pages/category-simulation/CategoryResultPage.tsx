import { Bookmark, Briefcase, ChevronRight, GraduationCap, Rocket, Sparkles, Wallet } from 'lucide-react'
import {
  CATEGORY_SIM,
  evaluateCategory,
  isSimCategory,
  type RuleTone,
  type SimCategory,
} from '@/entities/policy'
import { getInterestOption } from '@/entities/user-profile'
import { useAppState } from '@/features/app-flow'
import { cn, formatManWon } from '@/shared/lib'
import { Button } from '@/shared/ui'
import { StepHeader } from '@/widgets/step-header'
import styles from './CategorySimulation.module.css'

const ICON_BY_CATEGORY: Record<SimCategory, typeof Briefcase> = {
  job: Briefcase,
  education: GraduationCap,
  finance: Wallet,
  startup: Rocket,
}

const TONE_CLASS: Record<RuleTone, string> = {
  pass: styles.statusPass,
  fail: styles.statusFail,
  check: styles.statusNeutral,
}

export function CategoryResultPage() {
  const {
    profile,
    matchResult,
    activeConditionCategory,
    selectPolicy,
    isPolicySaved,
    toggleSavePolicy,
    navigate,
    goBack,
  } = useAppState()

  const category: SimCategory = isSimCategory(activeConditionCategory)
    ? activeConditionCategory
    : 'job'
  const sim = CATEGORY_SIM[category]
  const option = getInterestOption(category)
  const evaluation = evaluateCategory(category, profile)
  const Icon = ICON_BY_CATEGORY[category]

  const categoryItems = matchResult.items.filter((item) =>
    option.apiCategories.includes(item.policy.category),
  )
  const matched =
    categoryItems.find((item) => item.policy.category === sim.primaryPolicyCategory) ??
    categoryItems[0]
  const policyId = matched?.policy.id ?? null
  const saved = policyId ? isPolicySaved(policyId) : false

  const openDetail = () => {
    if (!policyId) return
    selectPolicy(policyId)
    navigate('policy-detail')
  }

  const openChecklist = () => {
    if (!policyId) return
    selectPolicy(policyId)
    navigate('checklist')
  }

  return (
    <section className={cn(styles.page, styles[`cat-${category}`])}>
      <StepHeader title={sim.resultTitle} onBack={goBack} />

      <div className={styles.content}>
        {evaluation.isEligible ? (
          <>
            <h1 className={styles.headline}>{option.label} 조건을 충족했어요</h1>
            <p className={styles.bigAccent}>예상 {formatManWon(evaluation.supportWon)}</p>
            <p className={styles.subtitle}>
              {evaluation.supportText}. 선정 결과와 추가 요건에 따라 달라져요.
            </p>
          </>
        ) : (
          <>
            <h1 className={styles.headline}>
              지금 조건에서는
              <br />
              <span className={styles.headlineAccent}>신청이 어려워요</span>
            </h1>
            <p className={styles.subtitle}>충족하지 못한 항목을 확인하고 조건을 바꿔 보세요.</p>
          </>
        )}

        <div className={styles.policyCard}>
          <div className={styles.cardTop}>
            <span className={styles.iconBox}>
              <Icon size={22} />
            </span>
            {policyId && (
              <button
                type="button"
                className={cn(styles.bookmarkBtn, saved && styles.bookmarkActive)}
                onClick={() => toggleSavePolicy(policyId)}
                aria-label={saved ? '혜택 저장 해제' : '혜택 저장'}
              >
                <Bookmark size={20} fill={saved ? 'currentColor' : 'none'} />
              </button>
            )}
          </div>

          <h2 className={styles.policyTitle}>{matched?.policy.name ?? sim.policyName}</h2>
          <p className={styles.policySub}>{matched?.policy.benefit_amount ?? sim.policyBenefit}</p>

          <div className={styles.checkTable}>
            {evaluation.rows.map((item) => (
              <div key={item.label} className={styles.checkRow}>
                <span className={styles.checkKey}>{item.label}</span>
                <span className={TONE_CLASS[item.tone]}>{item.status}</span>
              </div>
            ))}
          </div>
        </div>

        {policyId && (
          <button type="button" className={styles.aiLinkCard} onClick={openDetail}>
            <span className={styles.aiLinkLeft}>
              <Sparkles size={18} />
              AI 설명과 공고 근거 보기
            </span>
            <ChevronRight size={18} />
          </button>
        )}

        <p className={styles.ruleNote}>{sim.footnote}</p>
      </div>

      <div className={styles.footer}>
        {evaluation.isEligible && policyId ? (
          <Button fullWidth onClick={openChecklist}>
            신청 준비물 확인하기
          </Button>
        ) : (
          <Button fullWidth onClick={() => navigate('preview-category')}>
            분야 미리보기로 돌아가기
          </Button>
        )}
        <Button
          fullWidth
          variant="soft"
          className={styles.secondaryBtn}
          onClick={() => navigate('category-simulation')}
        >
          조건 바꿔 시뮬레이션하기
        </Button>
      </div>
    </section>
  )
}