import { Bookmark, ChevronRight, Home, Sparkles } from 'lucide-react'
import { evaluateSeoulRentRule, SHOWCASE_SEOUL_RENT_POLICY } from '@/entities/policy'
import { useAppState } from '@/features/app-flow'
import { cn, formatManUnit } from '@/shared/lib'
import { Button } from '@/shared/ui'
import { StepHeader } from '@/widgets/step-header'
import styles from './HousingSimulation.module.css'

export function HousingResultPage() {
  const {
    profile,
    selectPolicy,
    isPolicySaved,
    toggleSavePolicy,
    navigate,
    goBack,
  } = useAppState()

  const { depositMan, monthlyRentMan } = profile.conditions.housing
  const evaluation = evaluateSeoulRentRule(depositMan, monthlyRentMan)
  const policyId = SHOWCASE_SEOUL_RENT_POLICY.id
  const saved = isPolicySaved(policyId)

  const handleOpenDetail = () => {
    selectPolicy(policyId)
    navigate('policy-detail')
  }

  const handleOpenChecklist = () => {
    selectPolicy(policyId)
    navigate('checklist')
  }

  return (
    <section className={styles.page}>
      <StepHeader title="내 주거 혜택" onBack={goBack} />

      <div className={styles.content}>
        {evaluation.isEligible ? (
          <>
            <h1 className={styles.headline}>주거비 조건을 충족했어요</h1>
            <p className={styles.bigBlue}>최대 240만 원</p>
            <p className={styles.subtitle}>소득·재산 등 다른 요건과 선정 결과에 따라 달라져요.</p>
          </>
        ) : (
          <>
            <h1 className={styles.headline}>
              지금 조건에서 월세를
              <br />
              <span className={styles.headlineAccent}>
                {evaluation.excessRentMan > 0 ? `${evaluation.excessRentMan}만 원 낮춘다면?` : '조정해 볼까요?'}
              </span>
            </h1>
            <p className={styles.subtitle}>주거비 조건에 맞는 월세를 미리 알아보세요.</p>
          </>
        )}

        <div className={styles.policyCard}>
          <div className={styles.cardTop}>
            <span className={styles.homeIconBox}>
              <Home size={22} />
            </span>
            <button
              type="button"
              className={cn(styles.bookmarkBtn, saved && styles.bookmarkActive)}
              onClick={() => toggleSavePolicy(policyId)}
              aria-label={saved ? '혜택 저장 해제' : '혜택 저장'}
            >
              <Bookmark size={20} fill={saved ? 'currentColor' : 'none'} />
            </button>
          </div>

          <h2 className={styles.policyTitle}>{SHOWCASE_SEOUL_RENT_POLICY.name}</h2>
          <p className={styles.policySub}>{SHOWCASE_SEOUL_RENT_POLICY.benefit_amount}</p>

          <div className={styles.checkTable}>
            <div className={styles.checkRow}>
              <span className={styles.checkKey}>보증금 {formatManUnit(depositMan)}</span>
              <span className={evaluation.depositPassed ? styles.statusPass : styles.statusFail}>
                {evaluation.depositPassed ? '충족' : '기준 초과'}
              </span>
            </div>
            <div className={styles.checkRow}>
              <span className={styles.checkKey}>월세 {formatManUnit(monthlyRentMan)}</span>
              <span className={evaluation.rentPassed ? styles.statusPass : styles.statusFail}>
                {evaluation.rentPassed ? '주거비 충족' : '주거비 초과'}
              </span>
            </div>
            <div className={styles.checkRow}>
              <span className={styles.checkKey}>소득·재산 요건</span>
              <span className={styles.statusNeutral}>추가 확인</span>
            </div>
          </div>
        </div>

        <button type="button" className={styles.aiLinkCard} onClick={handleOpenDetail}>
          <span className={styles.aiLinkLeft}>
            <Sparkles size={18} />
            AI 설명과 공고 근거 보기
          </span>
          <ChevronRight size={18} />
        </button>
      </div>

      <div className={styles.footer}>
        {evaluation.isEligible ? (
          <Button fullWidth onClick={handleOpenChecklist}>
            신청 준비물 확인하기
          </Button>
        ) : (
          <Button fullWidth onClick={() => navigate('rent-simulation')}>
            월세 바꿔 보기
          </Button>
        )}
      </div>
    </section>
  )
}
