import {
  ArrowUp,
  ChevronRight,
  Code2,
  ExternalLink,
  Home,
  Image as ImageIcon,
  Mic,
  Sparkles,
} from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import {
  evaluatePolicyById,
  isClosedReference,
  type EvaluateResponse,
} from '@/entities/match'
import {
  askPolicyQuestion,
  fetchPolicyEasyExplanation,
  fetchPolicyFaq,
  type FaqItem,
} from '@/entities/policy'
import { useAppState } from '@/features/app-flow'
import { cn, formatManWon } from '@/shared/lib'
import { Badge, Button } from '@/shared/ui'
import { StepHeader } from '@/widgets/step-header'
import styles from './PolicyDetailPage.module.css'

export function PolicyDetailPage() {
  const { profile, selectedMatchedPolicy, matchSource, navigate, goBack } = useAppState()

  const { policy, reason, benefit_calc, needs_check_reasons } = selectedMatchedPolicy

  const [easyExplanationState, setEasyExplanationState] = useState<{
    policyId: string
    text: string
    source: 'ai' | 'template'
    disclaimer: string
  } | null>(null)
  const [faqState, setFaqState] = useState<{
    policyId: string
    items: FaqItem[]
    officialUrl: string | null
  } | null>(null)
  const [evalState, setEvalState] = useState<{
    policyId: string
    data: EvaluateResponse
  } | null>(null)
  const [question, setQuestion] = useState('')
  const [answerState, setAnswerState] = useState<{
    policyId: string
    text: string
    officialUrl?: string | null
  } | null>(null)
  const [isAsking, setIsAsking] = useState(false)

  useEffect(() => {
    if (matchSource !== 'api') return

    let active = true
    fetchPolicyEasyExplanation(policy.id)
      .then((res) => {
        if (active && res.text) {
          setEasyExplanationState({
            policyId: policy.id,
            text: res.text,
            source: res.source,
            disclaimer: res.disclaimer,
          })
        }
      })
      .catch(() => {
        // fallback to matched reason / summary
      })

    fetchPolicyFaq(policy.id)
      .then((res) => {
        if (active) {
          setFaqState({
            policyId: policy.id,
            items: res.items,
            officialUrl: res.official_url,
          })
        }
      })
      .catch(() => {
        // ignore faq load error
      })

    evaluatePolicyById(policy.id, profile)
      .then((data) => {
        if (active) {
          setEvalState({ policyId: policy.id, data })
        }
      })
      .catch(() => {
        // fallback to existing matched item
      })

    return () => {
      active = false
    }
  }, [matchSource, policy.id, profile])

  const easyExplanation =
    easyExplanationState?.policyId === policy.id ? easyExplanationState : null
  const faqItems = faqState?.policyId === policy.id ? faqState.items : []
  const evaluation = evalState?.policyId === policy.id ? evalState.data : null
  const answer = answerState?.policyId === policy.id ? answerState : null

  const isClosed = isClosedReference(selectedMatchedPolicy) || evaluation?.reference_only === true
  const activeBenefitCalc = evaluation?.benefit_calc ?? benefit_calc
  const activeNeedsCheck =
    evaluation && evaluation.needs_check_reasons.length > 0
      ? evaluation.needs_check_reasons
      : needs_check_reasons
  const activeHousingCost = evaluation?.housing_cost ?? selectedMatchedPolicy.housing_cost ?? null

  // 예시 데이터(fallback)는 계산 결과가 있어도 실제 금액처럼 보여주지 않습니다.
  const isExample = matchSource === 'fallback'
  const limitDisplay = isExample
    ? '확인 불가'
    : activeBenefitCalc.total_amount !== null
      ? `${activeBenefitCalc.is_maximum ? '최대 ' : ''}${formatManWon(activeBenefitCalc.total_amount)}`
      : policy.benefit_amount

  const buildLocalAnswer = (trimmed: string) => {
    if (trimmed.includes('기간') || trimmed.includes('언제') || trimmed.includes('마감')) {
      return policy.apply_start && policy.apply_end
        ? `신청 기간은 ${policy.apply_start} ~ ${policy.apply_end}입니다. 공고문에서 세부 일정을 꼭 확인하세요.`
        : '상시 신청이거나 별도 모집 공고에 따라 운영되는 정책입니다.'
    }
    if (trimmed.includes('소득') || trimmed.includes('재산') || trimmed.includes('조건')) {
      return policy.income_condition
        ? `추가 확인 조건: ${policy.income_condition}`
        : `${policy.target} 대상으로 운영되며, 별도 소득 제한 안내가 등록되어 있지 않아요.`
    }
    const amountText = matchSource === 'api' ? policy.benefit_amount : '지원금 확인 불가'
    return `[${policy.name}] 지원 대상은 "${policy.target}"이며, 지급 방식은 "${policy.payment_method}" (${amountText})입니다.`
  }

  const handleAsk = async (e: FormEvent) => {
    e.preventDefault()
    const trimmed = question.trim()
    if (!trimmed || isAsking) return

    setQuestion('')
    if (matchSource !== 'api') {
      setAnswerState({ policyId: policy.id, text: buildLocalAnswer(trimmed) })
      return
    }

    setIsAsking(true)
    try {
      const res = await askPolicyQuestion(policy.id, trimmed)
      setAnswerState({
        policyId: policy.id,
        text: res.answer,
        officialUrl: res.official_url,
      })
    } catch {
      setAnswerState({ policyId: policy.id, text: buildLocalAnswer(trimmed) })
    } finally {
      setIsAsking(false)
    }
  }

  const portalUrl =
    answer?.officialUrl ??
    (faqState?.policyId === policy.id ? faqState.officialUrl : null) ??
    policy.notice_url ??
    policy.apply_url
  const portalLabel =
    policy.id === 'seoul-rent-2026' ? '서울주거포털 공고 확인' : `${policy.region} 공식 공고 확인`
  const explanationText =
    easyExplanation?.text ||
    reason ||
    policy.summary ||
    '월세가 60만 원을 넘으면 보증금에 연 4.5%를 곱해 12로 나눈 금액을 월세에 더해요. 만 원 미만은 버리고 90만 원 이하인지 확인해요.'

  const lastPeriodText =
    selectedMatchedPolicy.last_apply_start || selectedMatchedPolicy.last_apply_end
      ? `${selectedMatchedPolicy.last_apply_start ?? ''} ~ ${selectedMatchedPolicy.last_apply_end ?? ''}`
      : policy.apply_start || policy.apply_end
        ? `${policy.apply_start ?? ''} ~ ${policy.apply_end ?? ''}`
        : null

  return (
    <section className={styles.page}>
      <StepHeader title="혜택 상세" onBack={goBack} />

      <div className={styles.content}>
        <div className={styles.topRow}>
          <span className={styles.iconBox}>
            <Home size={22} />
          </span>
          {isClosed && <Badge tone="neutral">모집 마감 · 지난 공고 참고</Badge>}
        </div>

        <h1 className={styles.title}>{policy.name}</h1>
        <p className={styles.meta}>
          {policy.region === '서울' ? '서울특별시' : policy.region}
          {policy.source === 'test' ? ' · 테스트 데이터' : ' · 공고 기준'}
        </p>

        {isExample && (
          <div className={styles.checkNotice}>
            예시 데이터예요. 백엔드 연결 후 실제 지원 한도를 확인할 수 있어요.
          </div>
        )}

        {isClosed && (
          <div className={styles.closedNotice}>
            <strong>모집이 마감된 정책이에요 (다음 모집 대비 참고)</strong>
            <p>
              {selectedMatchedPolicy.reference_note ??
                evaluation?.notice ??
                '지난 공고 기준으로 비교한 결과이며, 다음 모집 일정과 조건은 달라질 수 있어요.'}
            </p>
            {lastPeriodText && <p>지난 모집 기간: {lastPeriodText}</p>}
          </div>
        )}

        <div className={styles.aiBox}>
          <div className={styles.aiHeader}>
            <Sparkles size={16} />
            <span>{easyExplanation?.source === 'template' ? '쉬운 정책 요약' : 'AI 쉬운 설명'}</span>
          </div>
          <p className={styles.aiBody}>{explanationText}</p>
          {easyExplanation?.disclaimer && (
            <p className={styles.aiDisclaimer}>{easyExplanation.disclaimer}</p>
          )}
        </div>

        <div className={styles.limitRow}>
          <span className={styles.limitLabel}>지원 한도</span>
          <span className={styles.limitValue}>{limitDisplay}</span>
        </div>

        {activeHousingCost && activeHousingCost.meets !== null && (
          <div className={styles.checkNotice}>
            주거비 기준: {activeHousingCost.meets ? '충족 (최종 자격은 공고 확인)' : '기준 초과'}
            {activeHousingCost.converted_rent !== null
              ? ` · 환산월세 약 ${formatManWon(activeHousingCost.converted_rent)}`
              : ''}
          </div>
        )}

        {activeNeedsCheck.length > 0 && (
          <div className={styles.checkNotice}>{activeNeedsCheck.join(' · ')}</div>
        )}

        {faqItems.length > 0 && (
          <div className={styles.faqRow} aria-label="자주 묻는 질문">
            {faqItems.slice(0, 4).map((faq) => (
              <button
                key={faq.id}
                type="button"
                className={styles.faqChip}
                onClick={() =>
                  setAnswerState({
                    policyId: policy.id,
                    text: faq.answer,
                    officialUrl: faqState?.officialUrl,
                  })
                }
              >
                {faq.question}
              </button>
            ))}
          </div>
        )}

        {answer && <div className={styles.qaAnswer}>{answer.text}</div>}

        <form className={styles.qaBox} onSubmit={handleAsk}>
          <div className={styles.qaInputShell}>
            <input
              type="text"
              className={styles.qaInput}
              placeholder="궁금한 점을 물어보세요 (개인정보 입력 금지)"
              maxLength={200}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              disabled={isAsking}
              aria-label="정책에 대해 궁금한 점 질문하기"
            />
            <div className={styles.qaActions}>
              <span className={styles.qaIcons} aria-hidden="true">
                <ImageIcon size={16} />
                <Code2 size={16} />
                <Mic size={16} />
              </span>
              <button
                type="submit"
                disabled={isAsking || question.trim().length === 0}
                className={cn(styles.sendBtn, question.trim().length > 0 && styles.sendBtnActive)}
                aria-label="질문 전송"
              >
                <ArrowUp size={16} />
              </button>
            </div>
          </div>
        </form>

        <a
          href={portalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.portalLink}
        >
          <span className={styles.portalLeft}>
            <ExternalLink size={17} />
            {portalLabel}
          </span>
          <ChevronRight size={17} />
        </a>
      </div>

      <div className={styles.footer}>
        <Button fullWidth onClick={() => navigate('checklist')}>
          준비물 확인하기
        </Button>
      </div>
    </section>
  )
}
