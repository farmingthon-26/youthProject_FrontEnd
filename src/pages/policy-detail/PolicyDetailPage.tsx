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
import { askPolicyQuestion, fetchPolicyEasyExplanation } from '@/entities/policy'
import { useAppState } from '@/features/app-flow'
import { cn, formatManWon } from '@/shared/lib'
import { Button } from '@/shared/ui'
import { StepHeader } from '@/widgets/step-header'
import styles from './PolicyDetailPage.module.css'

export function PolicyDetailPage() {
  const { selectedMatchedPolicy, matchSource, navigate, goBack } = useAppState()

  const { policy, reason, benefit_calc, needs_check_reasons } = selectedMatchedPolicy

  const [easyExplanationState, setEasyExplanationState] = useState<{
    policyId: string
    text: string
  } | null>(null)
  const [question, setQuestion] = useState('')
  const [answerState, setAnswerState] = useState<{
    policyId: string
    text: string
  } | null>(null)
  const [isAsking, setIsAsking] = useState(false)

  useEffect(() => {
    if (matchSource !== 'api') return

    let active = true
    fetchPolicyEasyExplanation(policy.id)
      .then((res) => {
        if (active && res.text) {
          setEasyExplanationState({ policyId: policy.id, text: res.text })
        }
      })
      .catch(() => {
        // fallback to matched reason / summary
      })

    return () => {
      active = false
    }
  }, [matchSource, policy.id])

  const easyExplanation =
    easyExplanationState?.policyId === policy.id ? easyExplanationState.text : null
  const answer = answerState?.policyId === policy.id ? answerState.text : null

  const limitDisplay =
    benefit_calc.total_amount !== null
      ? `${benefit_calc.is_maximum ? '최대 ' : ''}${formatManWon(benefit_calc.total_amount)}`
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
    return `[${policy.name}] 지원 대상은 "${policy.target}"이며, 지급 방식은 "${policy.payment_method}" (${policy.benefit_amount})입니다.`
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
      setAnswerState({ policyId: policy.id, text: res.answer })
    } catch {
      setAnswerState({ policyId: policy.id, text: buildLocalAnswer(trimmed) })
    } finally {
      setIsAsking(false)
    }
  }

  const portalUrl = policy.notice_url ?? policy.apply_url
  const portalLabel =
    policy.id === 'seoul-rent-2026' ? '서울주거포털 공고 확인' : `${policy.region} 공식 공고 확인`
  const explanationText =
    easyExplanation ||
    reason ||
    policy.summary ||
    '월세가 60만 원을 넘으면 보증금에 연 4.5%를 곱해 12로 나눈 금액을 월세에 더해요. 만 원 미만은 버리고 90만 원 이하인지 확인해요.'

  return (
    <section className={styles.page}>
      <StepHeader title="혜택 상세" onBack={goBack} />

      <div className={styles.content}>
        <div className={styles.topRow}>
          <span className={styles.iconBox}>
            <Home size={22} />
          </span>
        </div>

        <h1 className={styles.title}>{policy.name}</h1>
        <p className={styles.meta}>
          {policy.region === '서울' ? '서울특별시' : policy.region}
          {policy.source === 'test' ? ' · 테스트 데이터' : ' · 공고 기준'}
        </p>

        <div className={styles.aiBox}>
          <div className={styles.aiHeader}>
            <Sparkles size={16} />
            <span>AI 쉬운 설명</span>
          </div>
          <p className={styles.aiBody}>{explanationText}</p>
        </div>

        <div className={styles.limitRow}>
          <span className={styles.limitLabel}>지원 한도</span>
          <span className={styles.limitValue}>{limitDisplay}</span>
        </div>

        {needs_check_reasons.length > 0 && (
          <div className={styles.checkNotice}>{needs_check_reasons.join(' · ')}</div>
        )}

        {answer && <div className={styles.qaAnswer}>{answer}</div>}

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
