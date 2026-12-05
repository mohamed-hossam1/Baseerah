'use client'

import { useState, type FormEvent } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Loader2,
  MessageSquare,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Save,
  ShieldAlert,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react'
import AppShell from './AppShell'
import DecisionCardSummary from './DecisionCardSummary'
import { useTranslate } from '@/context/I18nContext'
import { Link } from '@/shared/i18n'
import type { SerializedAssessment } from '@/lib/candidates'
import type { DecisionCardView } from '@/lib/decision-card'
import type { SerializedScoreOverride, SerializedScreeningCall } from '@/lib/screening'
import type { EvidenceLevel, ScreeningAnswerRating, ScreeningQuestion } from '@/db/schema'

interface Props {
  email: string | null
  job: { id: string; title: string; uiLanguage: string }
  candidate: { id: string; fileName: string }
  initialAssessment: SerializedAssessment
  initialScreeningCall: SerializedScreeningCall | null
  initialOverrides: SerializedScoreOverride[]
  initialDecisionCard?: DecisionCardView | null
}

interface EditDraft {
  question: string
  expectedAnswer: string
  redFlag: string
}

const RATING_OPTIONS: Array<{ value: Exclude<ScreeningAnswerRating, null>; key: 'rateStrong' | 'rateAcceptable' | 'rateWeak' }> = [
  { value: 'strong', key: 'rateStrong' },
  { value: 'acceptable', key: 'rateAcceptable' },
  { value: 'weak', key: 'rateWeak' },
]

const EVIDENCE_LEVELS: EvidenceLevel[] = ['Demonstrated', 'Claimed', 'Not found']

export default function ScreeningCallView({
  email,
  job,
  candidate,
  initialAssessment,
  initialScreeningCall,
  initialOverrides,
  initialDecisionCard = null,
}: Props) {
  const t = useTranslate()
  const [assessment, setAssessment] = useState(initialAssessment)
  const [screeningCall, setScreeningCall] = useState<SerializedScreeningCall | null>(initialScreeningCall)
  const [overrides, setOverrides] = useState<SerializedScoreOverride[]>(initialOverrides)
  const [decisionCard, setDecisionCard] = useState<DecisionCardView | null>(initialDecisionCard)

  const [generating, setGenerating] = useState(false)
  const [savingNotes, setSavingNotes] = useState(false)
  const [completing, setCompleting] = useState(false)
  const [refreshingCard, setRefreshingCard] = useState(false)
  const [togglingShortlist, setTogglingShortlist] = useState(false)
  const [regeneratingId, setRegeneratingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [showOverride, setShowOverride] = useState(false)
  const [showAudit, setShowAudit] = useState(false)

  const [notes, setNotes] = useState(initialScreeningCall?.generalNotes ?? '')

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editDraft, setEditDraft] = useState<EditDraft>({ question: '', expectedAnswer: '', redFlag: '' })

  const [newKind, setNewKind] = useState<'general' | 'verification'>('general')
  const [newClaimed, setNewClaimed] = useState('')
  const [newQuestion, setNewQuestion] = useState('')
  const [newExpected, setNewExpected] = useState('')
  const [newRedFlag, setNewRedFlag] = useState('')
  const [adding, setAdding] = useState(false)

  const [overallInput, setOverallInput] = useState(String(initialAssessment.effectiveOverallMatch))
  const [overallReason, setOverallReason] = useState('')
  const [applyingOverall, setApplyingOverall] = useState(false)

  const [criterionId, setCriterionId] = useState(initialAssessment.criterionResults[0]?.criterionId ?? '')
  const [criterionLevel, setCriterionLevel] = useState<EvidenceLevel>('Demonstrated')
  const [criterionReason, setCriterionReason] = useState('')
  const [applyingCriterion, setApplyingCriterion] = useState(false)

  const questions = screeningCall?.questions ?? []
  const generalQuestions = questions.filter((q) => q.kind === 'general')
  const verificationQuestions = questions.filter((q) => q.kind === 'verification')
  const isCompleted = screeningCall?.status === 'completed'

  const evidenceLabel = (level: EvidenceLevel): string => {
    if (level === 'Demonstrated') return t('evidenceLevelDemonstrated')
    if (level === 'Claimed') return t('evidenceLevelClaimed')
    return t('evidenceLevelNotFound')
  }

  const persistQuestions = async (nextQuestions: ScreeningQuestion[]): Promise<SerializedScreeningCall | null> => {
    const res = await fetch(`/api/jobs/${job.id}/candidates/${candidate.id}/screening`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questions: nextQuestions }),
    })
    if (!res.ok) throw new Error('save failed')
    const data = (await res.json()) as {
      screeningCall: SerializedScreeningCall
      decisionCard?: DecisionCardView | null
    }
    setScreeningCall(data.screeningCall)
    if (data.decisionCard !== undefined) setDecisionCard(data.decisionCard)
    return data.screeningCall
  }

  const generateGuide = async () => {
    if (generating) return
    setGenerating(true)
    setError(null)
    try {
      const res = await fetch(`/api/jobs/${job.id}/candidates/${candidate.id}/screening/generate`, { method: 'POST' })
      if (!res.ok) throw new Error('generate failed')
      const data = (await res.json()) as { screeningCall: SerializedScreeningCall }
      setScreeningCall(data.screeningCall)
      setNotes(data.screeningCall.generalNotes ?? '')
    } catch {
      setError(t('errorGeneric'))
    } finally {
      setGenerating(false)
    }
  }

  const setRating = async (questionId: string, rating: Exclude<ScreeningAnswerRating, null>) => {
    setError(null)
    const next = questions.map((q) => (q.id === questionId ? { ...q, rating } : q))
    try {
      await persistQuestions(next)
    } catch {
      setError(t('errorGeneric'))
    }
  }

  const startEdit = (question: ScreeningQuestion) => {
    setEditingId(question.id)
    setEditDraft({ question: question.question, expectedAnswer: question.expectedAnswer, redFlag: question.redFlag })
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditDraft({ question: '', expectedAnswer: '', redFlag: '' })
  }

  const saveEdit = async (questionId: string) => {
    setError(null)
    const next = questions.map((q) =>
      q.id === questionId
        ? { ...q, question: editDraft.question, expectedAnswer: editDraft.expectedAnswer, redFlag: editDraft.redFlag }
        : q,
    )
    try {
      await persistQuestions(next)
      cancelEdit()
    } catch {
      setError(t('errorGeneric'))
    }
  }

  const deleteQuestion = async (questionId: string) => {
    setError(null)
    const next = questions.filter((q) => q.id !== questionId)
    try {
      await persistQuestions(next)
    } catch {
      setError(t('errorGeneric'))
    }
  }

  const regenerate = async (questionId: string) => {
    if (regeneratingId) return
    setRegeneratingId(questionId)
    setError(null)
    try {
      const res = await fetch(`/api/jobs/${job.id}/candidates/${candidate.id}/screening/regenerate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId }),
      })
      if (!res.ok) throw new Error('regenerate failed')
      const data = (await res.json()) as { screeningCall: SerializedScreeningCall }
      setScreeningCall(data.screeningCall)
    } catch {
      setError(t('errorGeneric'))
    } finally {
      setRegeneratingId(null)
    }
  }

  const addQuestion = async (e: FormEvent) => {
    e.preventDefault()
    if (adding) return
    if (!newQuestion.trim()) return
    setAdding(true)
    setError(null)
    const question: ScreeningQuestion = {
      id: `custom_${Date.now()}_${Math.random().toString(16).slice(2)}`,
      kind: newKind,
      claimedItem: newKind === 'verification' ? (newClaimed.trim() || null) : null,
      question: newQuestion.trim(),
      expectedAnswer: newExpected.trim(),
      redFlag: newRedFlag.trim(),
      rating: null,
      note: '',
    }
    try {
      await persistQuestions([...questions, question])
      setNewQuestion('')
      setNewExpected('')
      setNewRedFlag('')
      setNewClaimed('')
    } catch {
      setError(t('errorGeneric'))
    } finally {
      setAdding(false)
    }
  }

  const saveNotes = async () => {
    if (savingNotes) return
    setSavingNotes(true)
    setError(null)
    try {
      const res = await fetch(`/api/jobs/${job.id}/candidates/${candidate.id}/screening`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ generalNotes: notes, status: screeningCall?.status ?? 'in_progress' }),
      })
      if (!res.ok) throw new Error('save notes failed')
      const data = (await res.json()) as {
        screeningCall: SerializedScreeningCall
        decisionCard?: DecisionCardView | null
      }
      setScreeningCall(data.screeningCall)
      setNotes(data.screeningCall.generalNotes ?? '')
      if (data.decisionCard !== undefined) setDecisionCard(data.decisionCard)
    } catch {
      setError(t('errorGeneric'))
    } finally {
      setSavingNotes(false)
    }
  }

  const completeCall = async () => {
    if (completing) return
    setCompleting(true)
    setError(null)
    try {
      const res = await fetch(`/api/jobs/${job.id}/candidates/${candidate.id}/screening`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ generalNotes: notes, status: 'completed' }),
      })
      if (!res.ok) throw new Error('complete failed')
      const data = (await res.json()) as {
        screeningCall: SerializedScreeningCall
        decisionCard?: DecisionCardView | null
      }
      setScreeningCall(data.screeningCall)
      setNotes(data.screeningCall.generalNotes ?? '')
      if (data.decisionCard !== undefined) setDecisionCard(data.decisionCard)
    } catch {
      setError(t('errorGeneric'))
    } finally {
      setCompleting(false)
    }
  }

  const refreshCard = async () => {
    if (refreshingCard) return
    setRefreshingCard(true)
    setError(null)
    try {
      const res = await fetch(`/api/jobs/${job.id}/candidates/${candidate.id}/decision-card`, {
        method: 'POST',
      })
      if (!res.ok) throw new Error('refresh decision card failed')
      const data = (await res.json()) as { decisionCard: DecisionCardView }
      setDecisionCard(data.decisionCard)
    } catch {
      setError(t('errorGeneric'))
    } finally {
      setRefreshingCard(false)
    }
  }

  const toggleShortlist = async () => {
    if (togglingShortlist || !decisionCard) return
    setTogglingShortlist(true)
    setError(null)
    try {
      const res = await fetch(`/api/jobs/${job.id}/candidates/${candidate.id}/shortlist`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shortlisted: !decisionCard.isShortlisted }),
      })
      if (!res.ok) throw new Error('toggle shortlist failed')
      const data = (await res.json()) as { decisionCard: DecisionCardView }
      setDecisionCard(data.decisionCard)
    } catch {
      setError(t('errorGeneric'))
    } finally {
      setTogglingShortlist(false)
    }
  }

  const applyOverallOverride = async (e: FormEvent) => {
    e.preventDefault()
    if (applyingOverall) return
    if (!overallReason.trim()) return
    setApplyingOverall(true)
    setError(null)
    try {
      const res = await fetch(`/api/jobs/${job.id}/candidates/${candidate.id}/override`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetType: 'overall_match', newValue: Number(overallInput), reason: overallReason }),
      })
      if (!res.ok) throw new Error('override failed')
      const data = (await res.json()) as {
        assessment: SerializedAssessment
        override: SerializedScoreOverride
        decisionCard?: DecisionCardView | null
      }
      setAssessment(data.assessment)
      setOverrides((prev) => [data.override, ...prev])
      if (data.decisionCard !== undefined) setDecisionCard(data.decisionCard)
      setOverallReason('')
    } catch {
      setError(t('errorGeneric'))
    } finally {
      setApplyingOverall(false)
    }
  }

  const applyCriterionOverride = async (e: FormEvent) => {
    e.preventDefault()
    if (applyingCriterion) return
    if (!criterionReason.trim() || !criterionId) return
    setApplyingCriterion(true)
    setError(null)
    try {
      const res = await fetch(`/api/jobs/${job.id}/candidates/${candidate.id}/override`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetType: 'criterion_evidence',
          criterionId,
          newValue: criterionLevel,
          reason: criterionReason,
        }),
      })
      if (!res.ok) throw new Error('override failed')
      const data = (await res.json()) as {
        assessment: SerializedAssessment
        override: SerializedScoreOverride
        decisionCard?: DecisionCardView | null
      }
      setAssessment(data.assessment)
      setOverrides((prev) => [data.override, ...prev])
      if (data.decisionCard !== undefined) setDecisionCard(data.decisionCard)
      setCriterionReason('')
    } catch {
      setError(t('errorGeneric'))
    } finally {
      setApplyingCriterion(false)
    }
  }

  const renderQuestionCard = (question: ScreeningQuestion) => {
    const isEditing = editingId === question.id
    const isRegenerating = regeneratingId === question.id
    return (
      <div
        key={question.id}
        data-testid="screening-question"
        data-kind={question.kind}
        className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`badge ${
                question.kind === 'verification'
                  ? 'bg-[var(--color-accent-wash)] text-[var(--color-accent-deep)]'
                  : 'bg-[var(--color-paper-2)] text-[var(--color-ink-2)]'
              }`}
            >
              {question.kind === 'verification' ? t('verificationQuestion') : t('generalQuestion')}
            </span>
            {question.kind === 'verification' && question.claimedItem && (
              <span
                data-testid="screening-verifies-claimed"
                className="badge bg-[var(--color-warning-wash)] text-[var(--color-warning)]"
              >
                {t('verifiesClaimed', { item: question.claimedItem })}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              data-testid="screening-edit"
              aria-label={t('editQuestion')}
              onClick={() => startEdit(question)}
              className="flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-input)] border border-[var(--color-rule)] text-[var(--color-muted)] transition-[background-color,color,border-color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-ink)]"
            >
              <Pencil size={14} />
            </button>
            <button
              type="button"
              data-testid="screening-regenerate"
              aria-label={t('regenerateQuestion')}
              onClick={() => regenerate(question.id)}
              disabled={isRegenerating}
              className="flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-input)] border border-[var(--color-rule)] text-[var(--color-muted)] transition-[background-color,color,border-color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-ink)] disabled:opacity-50"
            >
              {isRegenerating ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
            </button>
            <button
              type="button"
              data-testid="screening-delete"
              aria-label={t('deleteQuestion')}
              onClick={() => deleteQuestion(question.id)}
              className="flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-input)] border border-[var(--color-error)] text-[var(--color-error)] transition-[background-color,color,border-color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-[var(--color-error-wash)]"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>

        {isEditing ? (
          <div className="mt-2 space-y-2">
            <textarea
              data-testid="screening-edit-question"
              value={editDraft.question}
              onChange={(e) => setEditDraft((d) => ({ ...d, question: e.target.value }))}
              aria-label={t('questionLabel')}
              className="input-field min-h-16"
            />
            <textarea
              data-testid="screening-edit-expected"
              value={editDraft.expectedAnswer}
              onChange={(e) => setEditDraft((d) => ({ ...d, expectedAnswer: e.target.value }))}
              aria-label={t('expectedAnswer')}
              className="input-field min-h-16"
            />
            <textarea
              data-testid="screening-edit-redflag"
              value={editDraft.redFlag}
              onChange={(e) => setEditDraft((d) => ({ ...d, redFlag: e.target.value }))}
              aria-label={t('redFlag')}
              className="input-field min-h-16"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="screening-edit-save"
                onClick={() => saveEdit(question.id)}
                className="btn-primary min-h-11 px-3 text-xs"
              >
                <Check size={14} />
                {t('saveQuestion')}
              </button>
              <button
                type="button"
                data-testid="screening-edit-cancel"
                onClick={cancelEdit}
                className="btn-secondary min-h-11 px-3 text-xs"
              >
                <X size={14} />
                {t('cancelEdit')}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-2 space-y-2">
            <p className="text-sm font-medium text-[var(--color-ink)]">{question.question}</p>
            <div className="rounded-[var(--radius-input)] bg-[var(--color-paper-2)] p-2.5">
              <p className="text-[11px] font-medium text-[var(--color-muted)]">{t('expectedAnswer')}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-ink-2)]">{question.expectedAnswer}</p>
            </div>
            <div className="rounded-[var(--radius-input)] border border-[var(--color-error)] bg-[var(--color-error-wash)] p-2.5">
              <p className="flex items-center gap-1 text-[11px] font-medium text-[var(--color-error)]">
                <AlertTriangle size={12} />
                {t('redFlag')}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-error)]">{question.redFlag}</p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-[var(--color-muted)]">{t('ratingLabel')}:</span>
              {RATING_OPTIONS.map((option) => {
                const selected = question.rating === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    data-testid="screening-rate"
                    data-rating={option.value}
                    aria-pressed={selected}
                    onClick={() => setRating(question.id, option.value)}
                    className={`badge min-h-11 transition-[background-color,color,border-color] duration-[var(--dur-micro)] ease-[var(--ease-out)] ${
                      selected
                        ? 'bg-[var(--color-accent)] text-[var(--color-accent-ink)]'
                        : 'bg-[var(--color-paper-2)] text-[var(--color-ink-2)] hover:bg-[var(--color-paper-3)]'
                    }`}
                  >
                    {t(option.key)}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <AppShell email={email} jobTitle={job.title}>
      <div className="workspace-page">
        <div className="mx-auto w-full max-w-4xl">
          <div className="flex flex-col gap-3">
            <Link
              href={`/workspace/jobs/${job.id}`}
              className="inline-flex min-h-11 w-fit items-center gap-1.5 text-xs font-medium text-[var(--color-muted)] transition-[color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--color-accent)]"
            >
              <ArrowLeft size={14} className="rtl:-scale-x-100" />
              {t('backToJob')}
            </Link>

            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-accent)]">
                  <Phone size={17} />
                </span>
                <h1 className="workspace-heading truncate">{t('screeningCallTitle')}</h1>
              </div>
              <p className="workspace-description">{t('screeningCallSubtitle')}</p>
              <p className="text-xs text-[var(--color-muted)]">
                {candidate.fileName} · {job.title}
              </p>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-3 rounded-[var(--radius-input)] border border-[var(--color-error)] bg-[var(--color-error-wash)] px-4 py-2 text-sm text-[var(--color-error)]"
            >
              {error}
            </p>
          )}

          {!screeningCall ? (
            <section className="card mt-4 flex flex-col items-center gap-3 px-4 py-12 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-accent)]">
                <ClipboardList size={22} />
              </span>
              <h2 className="text-sm font-semibold text-[var(--color-ink)]">{t('screeningGuideEmptyTitle')}</h2>
              <p className="max-w-md text-xs leading-relaxed text-[var(--color-muted)]">{t('screeningGuideEmptyDesc')}</p>
              <button
                type="button"
                data-testid="generate-screening-guide"
                onClick={generateGuide}
                disabled={generating}
                className="btn-primary mt-1"
              >
                {generating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                {generating ? t('generatingGuide') : t('generateScreeningGuide')}
              </button>
            </section>
          ) : (
            <>
              <section className="card mt-4 p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      data-testid="screening-status-badge"
                      className={`badge ${
                        isCompleted
                          ? 'bg-[var(--color-success-wash)] text-[var(--color-success)]'
                          : 'bg-[var(--color-warning-wash)] text-[var(--color-warning)]'
                      }`}
                    >
                      {isCompleted ? t('screeningCallCompleted') : t('screeningCallInProgress')}
                    </span>
                    {isCompleted && <CheckCircle2 size={16} className="text-[var(--color-success)]" />}
                  </div>
                  <button
                    type="button"
                    data-testid="generate-screening-guide"
                    onClick={generateGuide}
                    disabled={generating}
                    className="btn-secondary"
                  >
                    {generating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                    {generating ? t('generatingGuide') : t('regenerateGuide')}
                  </button>
                </div>
              </section>

              <section className="card mt-4 p-4">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--color-ink)]">
                  <MessageSquare size={15} />
                  {t('generalQuestions')}
                </h2>
                <div className="mt-3 space-y-2">
                  {generalQuestions.length === 0 ? (
                    <p className="rounded-[var(--radius-input)] bg-[var(--color-paper-2)] px-4 py-6 text-center text-sm text-[var(--color-muted)]">
                      {t('noQuestions')}
                    </p>
                  ) : (
                    generalQuestions.map(renderQuestionCard)
                  )}
                </div>
              </section>

              <section className="card mt-4 p-4">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--color-ink)]">
                  <ShieldAlert size={15} />
                  {t('verificationQuestions')}
                </h2>
                <div className="mt-3 space-y-2">
                  {verificationQuestions.length === 0 ? (
                    <p className="rounded-[var(--radius-input)] bg-[var(--color-paper-2)] px-4 py-6 text-center text-sm text-[var(--color-muted)]">
                      {t('noQuestions')}
                    </p>
                  ) : (
                    verificationQuestions.map(renderQuestionCard)
                  )}
                </div>
              </section>

              <section className="card mt-4 p-4">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--color-ink)]">
                  <Plus size={15} />
                  {t('addQuestion')}
                </h2>
                <form onSubmit={addQuestion} className="mt-3 space-y-2">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <select
                      data-testid="screening-new-kind"
                      value={newKind}
                      onChange={(e) => setNewKind(e.target.value as 'general' | 'verification')}
                      aria-label={t('questionKind')}
                      className="input-field"
                    >
                      <option value="general">{t('generalQuestion')}</option>
                      <option value="verification">{t('verificationQuestion')}</option>
                    </select>
                    {newKind === 'verification' && (
                      <input
                        data-testid="screening-new-claimed"
                        value={newClaimed}
                        onChange={(e) => setNewClaimed(e.target.value)}
                        placeholder={t('claimedItemPlaceholder')}
                        aria-label={t('claimedItemLabel')}
                        className="input-field"
                      />
                    )}
                  </div>
                  <textarea
                    data-testid="screening-new-question"
                    value={newQuestion}
                    onChange={(e) => setNewQuestion(e.target.value)}
                    placeholder={t('questionPlaceholder')}
                    aria-label={t('questionLabel')}
                    className="input-field min-h-16"
                  />
                  <textarea
                    data-testid="screening-new-expected"
                    value={newExpected}
                    onChange={(e) => setNewExpected(e.target.value)}
                    placeholder={t('expectedAnswerPlaceholder')}
                    aria-label={t('expectedAnswer')}
                    className="input-field min-h-16"
                  />
                  <textarea
                    data-testid="screening-new-redflag"
                    value={newRedFlag}
                    onChange={(e) => setNewRedFlag(e.target.value)}
                    placeholder={t('redFlagPlaceholder')}
                    aria-label={t('redFlag')}
                    className="input-field min-h-16"
                  />
                  <button
                    type="submit"
                    data-testid="screening-add-submit"
                    disabled={adding || !newQuestion.trim()}
                    className="btn-primary"
                  >
                    {adding ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
                    {t('addQuestion')}
                  </button>
                </form>
              </section>

              <section className="card mt-4 p-4">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--color-ink)]">
                  <ClipboardList size={15} />
                  {t('callNotes')}
                </h2>
                <textarea
                  data-testid="screening-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t('callNotesPlaceholder')}
                  aria-label={t('callNotes')}
                  className="input-field mt-3 min-h-28"
                />
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    data-testid="screening-save-notes"
                    onClick={saveNotes}
                    disabled={savingNotes || isCompleted}
                    className="btn-secondary"
                  >
                    {savingNotes ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                    {t('saveNotes')}
                  </button>
                  <button
                    type="button"
                    data-testid="screening-complete"
                    onClick={completeCall}
                    disabled={completing || isCompleted}
                    className="btn-primary"
                  >
                    {completing ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                    {isCompleted ? t('screeningCallCompleted') : t('completeScreeningCall')}
                  </button>
                </div>
              </section>

              <section className="card mt-4 p-4">
                <button
                  type="button"
                  onClick={() => setShowOverride((v) => !v)}
                  aria-expanded={showOverride}
                  className="flex min-h-11 w-full items-center justify-between gap-2 text-start"
                >
                  <span className="flex items-center gap-2 text-sm font-semibold text-[var(--color-ink)]">
                    <ShieldAlert size={15} />
                    {t('overrideTitle')}
                  </span>
                  {showOverride ? (
                    <ChevronUp size={16} className="text-[var(--color-muted)]" />
                  ) : (
                    <ChevronDown size={16} className="text-[var(--color-muted)]" />
                  )}
                </button>
                {showOverride && (
                <>
                <p className="mt-1 text-xs text-[var(--color-muted)]">{t('overrideSubtitle')}</p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span
                    data-testid="original-ai-match"
                    className="badge bg-[var(--color-paper-2)] text-[var(--color-ink-2)] tabular-nums"
                  >
                    {t('originalAiMatch')}: {t('matchScore', { score: assessment.aiOverallMatch })}
                  </span>
                  <span
                    data-testid="effective-overall-match"
                    className="badge bg-[var(--color-accent-wash)] text-[var(--color-accent-deep)] tabular-nums"
                  >
                    {t('effectiveMatch')}: {t('matchScore', { score: assessment.effectiveOverallMatch })}
                  </span>
                </div>

                <form
                  onSubmit={applyOverallOverride}
                  className="mt-3 rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3"
                >
                  <label className="text-xs font-medium text-[var(--color-ink-2)]">{t('overrideOverallMatch')}</label>
                  <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                    <input
                      data-testid="override-overall-input"
                      type="number"
                      min={0}
                      max={100}
                      value={overallInput}
                      onChange={(e) => setOverallInput(e.target.value)}
                      aria-label={t('overrideOverallMatch')}
                      className="input-field sm:w-32"
                    />
                    <input
                      data-testid="override-overall-reason"
                      value={overallReason}
                      onChange={(e) => setOverallReason(e.target.value)}
                      placeholder={t('overrideReasonPlaceholder')}
                      aria-label={t('overrideReasonLabel')}
                      className="input-field flex-1"
                    />
                    <button
                      type="submit"
                      data-testid="override-overall-apply"
                      disabled={applyingOverall || !overallReason.trim()}
                      className="btn-primary shrink-0"
                    >
                      {applyingOverall ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                      {t('applyOverride')}
                    </button>
                  </div>
                  {!overallReason.trim() && (
                    <p data-testid="override-overall-reason-hint" className="mt-1.5 text-[11px] text-[var(--color-ink-2)]">
                      {t('overrideReasonRequired')}
                    </p>
                  )}
                </form>

                <form
                  onSubmit={applyCriterionOverride}
                  className="mt-3 rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3"
                >
                  <label className="text-xs font-medium text-[var(--color-ink-2)]">{t('overrideCriterionEvidence')}</label>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    <select
                      data-testid="override-criterion-select"
                      value={criterionId}
                      onChange={(e) => setCriterionId(e.target.value)}
                      aria-label={t('selectCriterion')}
                      className="input-field"
                    >
                      {assessment.criterionResults.map((result) => (
                        <option key={result.criterionId} value={result.criterionId}>
                          {result.criterionName}
                        </option>
                      ))}
                    </select>
                    <select
                      data-testid="override-criterion-level"
                      value={criterionLevel}
                      onChange={(e) => setCriterionLevel(e.target.value as EvidenceLevel)}
                      aria-label={t('selectEvidenceLevel')}
                      className="input-field"
                    >
                      {EVIDENCE_LEVELS.map((level) => (
                        <option key={level} value={level}>
                          {evidenceLabel(level)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                    <input
                      data-testid="override-criterion-reason"
                      value={criterionReason}
                      onChange={(e) => setCriterionReason(e.target.value)}
                      placeholder={t('overrideReasonPlaceholder')}
                      aria-label={t('overrideReasonLabel')}
                      className="input-field flex-1"
                    />
                    <button
                      type="submit"
                      data-testid="override-criterion-apply"
                      disabled={applyingCriterion || !criterionReason.trim() || !criterionId}
                      className="btn-primary shrink-0"
                    >
                      {applyingCriterion ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                      {t('applyOverride')}
                    </button>
                  </div>
                  {!criterionReason.trim() && (
                    <p data-testid="override-criterion-reason-hint" className="mt-1.5 text-[11px] text-[var(--color-ink-2)]">
                      {t('overrideReasonRequired')}
                    </p>
                  )}
                </form>
                </>
                )}
              </section>

              <section className="card mt-4 p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--color-ink)]">
                    <Award size={15} />
                    {t('decisionCardTitle')}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      data-testid="refresh-decision-card"
                      onClick={refreshCard}
                      disabled={refreshingCard}
                      className="btn-secondary min-h-11 px-3 text-xs"
                    >
                      {refreshingCard ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
                      {refreshingCard ? t('refreshingDecisionCard') : t('refreshDecisionCard')}
                    </button>
                    {decisionCard && (
                      <button
                        type="button"
                        data-testid="shortlist-toggle"
                        aria-pressed={decisionCard.isShortlisted}
                        onClick={toggleShortlist}
                        disabled={togglingShortlist}
                        className={
                          decisionCard.isShortlisted
                            ? 'btn-primary min-h-11 px-3 text-xs'
                            : 'btn-secondary min-h-11 px-3 text-xs'
                        }
                      >
                        {togglingShortlist ? <Loader2 size={14} className="animate-spin" /> : <Star size={14} />}
                        {decisionCard.isShortlisted ? t('removeFromShortlist') : t('addToShortlist')}
                      </button>
                    )}
                  </div>
                </div>
                <p className="mt-1 text-xs text-[var(--color-muted)]">{t('decisionCardSubtitle')}</p>
                <div className="mt-3">
                  {decisionCard ? (
                    <DecisionCardSummary card={decisionCard} />
                  ) : (
                    <p className="rounded-[var(--radius-input)] bg-[var(--color-paper-2)] px-4 py-6 text-center text-sm text-[var(--color-muted)]">
                      {t('screeningGuideEmptyDesc')}
                    </p>
                  )}
                </div>
              </section>

              <section className="card mt-4 p-4">
                <button
                  type="button"
                  onClick={() => setShowAudit((v) => !v)}
                  aria-expanded={showAudit}
                  className="flex min-h-11 w-full items-center justify-between gap-2 text-start"
                >
                  <span className="flex items-center gap-2 text-sm font-semibold text-[var(--color-ink)]">
                    <ClipboardList size={15} />
                    {t('auditTrail')}
                  </span>
                  {showAudit ? (
                    <ChevronUp size={16} className="text-[var(--color-muted)]" />
                  ) : (
                    <ChevronDown size={16} className="text-[var(--color-muted)]" />
                  )}
                </button>
                {showAudit && (
                <div data-testid="override-audit-trail" className="mt-3 space-y-2">
                  {overrides.length === 0 ? (
                    <p className="rounded-[var(--radius-input)] bg-[var(--color-paper-2)] px-4 py-6 text-center text-sm text-[var(--color-muted)]">
                      {t('auditTrailEmpty')}
                    </p>
                  ) : (
                    overrides.map((entry) => (
                      <div
                        key={entry.id}
                        data-testid="override-audit-item"
                        className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-medium text-[var(--color-ink)]">
                            {entry.targetType === 'overall_match'
                              ? t('auditOverallMatch')
                              : `${t('criterionLabel')}: ${entry.criterionName ?? entry.criterionId ?? ''}`}
                          </span>
                          <span className="text-[11px] text-[var(--color-muted)] tabular-nums">
                            {new Date(entry.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[var(--color-ink-2)]">
                          <span className="font-medium">{t('auditActor')}:</span> {entry.actorEmail || entry.actorUserId}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--color-ink-2)]">
                          <span className="font-medium">{t('auditChange')}:</span> {entry.previousValue} → {entry.newValue}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--color-ink-2)]">
                          <span className="font-medium">{t('auditReason')}:</span> {entry.reason}
                        </p>
                      </div>
                    ))
                  )}
                </div>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    </AppShell>
  )
}