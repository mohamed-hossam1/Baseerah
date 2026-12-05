'use client'

import { useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Columns3,
  Copy,
  Eye,
  EyeOff,
  FileText,
  Languages,
  Link2,
  ListChecks,
  Loader2,
  MessageSquare,
  Phone,
  Plus,
  Quote,
  Save,
  ShieldCheck,
  ShieldOff,
  Sparkles,
  Star,
  ThumbsUp,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react'
import AppShell from './AppShell'
import DecisionCardSummary from './DecisionCardSummary'
import { useTranslate, useLocaleRouter } from '@/context/I18nContext'
import { Link } from '@/shared/i18n'
import { MAX_COMPARE, MIN_COMPARE, canCompare, toggleSelection } from '@/lib/comparison'
import type { SerializedCandidate } from '@/lib/candidates'

export interface JobData {
  id: string
  title: string
  status: string
  uiLanguage: string
  jdText: string | null
  aiDisclosure: boolean
  intakeSummary: string | null
  unresolvedTechnicalGaps: string[]
  assumptionsUsed: boolean
  assumptionsList: string[]
  approvedMatrixVersion: number | null
  approvedAt: string | null
}

export interface ManagerIntakeFormData {
  token: string
  status: 'pending' | 'completed' | 'skipped_with_assumptions'
  jobTitle: string
  uiLanguage: string
  questions: { id: string; question: string; hint?: string; suggestedAnswer?: string }[]
  answers: { questionId: string; answer: string }[]
  submittedAt: string | null
}

export interface CriterionRow {
  id: string
  name: string
  requirementType: 'must_have' | 'nice_to_have'
  weight: number
  expectedLevel: string
  sortOrder: number
}

export interface MatrixData {
  id: string
  version: number
  isApproved: boolean
  approvedAt: string | null
  criteria: CriterionRow[]
}

interface Props {
  email: string | null
  job: JobData
  initialMatrix: MatrixData | null
  initialManagerForm: ManagerIntakeFormData | null
  initialCandidates: SerializedCandidate[]
  initialShortlistUrl?: string
}

function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `c_${Date.now()}_${Math.random().toString(16).slice(2)}`
}

interface StepItem {
  n: number
  label: string
  done: boolean
}

function Stepper({ steps, current, onSelect }: { steps: StepItem[]; current: number; onSelect: (n: number) => void }) {
  return (
    <div className="sleek-scrollbar flex items-center gap-1 overflow-x-auto rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-1">
      {steps.map((step, index) => (
        <div key={step.n} className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onSelect(step.n)}
            aria-current={current === step.n ? 'step' : undefined}
            className={`flex min-h-11 items-center gap-2 rounded-[var(--radius-input)] px-3 py-2 text-xs font-medium transition-[background-color,color,border-color,box-shadow] duration-[var(--dur-micro)] ease-[var(--ease-out)] ${
              current === step.n
                ? 'bg-[var(--color-accent)] text-[var(--color-accent-ink)] shadow-[var(--shadow-key-accent)]'
                : step.done
                  ? 'text-[var(--color-accent-deep)] hover:bg-[var(--color-accent-wash)]'
                  : 'text-[var(--color-muted)] hover:bg-[var(--color-paper-2)]'
            }`}
          >
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold tabular-nums ${
                current === step.n
                  ? 'bg-[var(--color-accent-deep)] text-[var(--color-accent-ink)]'
                  : step.done
                    ? 'bg-[var(--color-success-wash)] text-[var(--color-success)]'
                    : 'bg-[var(--color-paper-2)] text-[var(--color-muted)]'
              }`}
            >
              {step.done && current !== step.n ? <Check size={13} /> : step.n}
            </span>
            <span className="whitespace-nowrap">{step.label}</span>
          </button>
          {index < steps.length - 1 && <span className="mx-0.5 h-px w-4 shrink-0 bg-[var(--color-rule)]" />}
        </div>
      ))}
    </div>
  )
}

export default function JobDetailView({
  email,
  job: initialJob,
  initialMatrix,
  initialManagerForm,
  initialCandidates,
  initialShortlistUrl = '',
}: Props) {
  const t = useTranslate()
  const router = useLocaleRouter()
  const [job, setJob] = useState<JobData>(initialJob)
  const [matrix, setMatrix] = useState<MatrixData | null>(initialMatrix)
  const [criteria, setCriteria] = useState<CriterionRow[]>(initialMatrix?.criteria ?? [])
  const [managerForm, setManagerForm] = useState<ManagerIntakeFormData | null>(initialManagerForm)
  const [managerUrl, setManagerUrl] = useState(initialManagerForm ? `/m/${initialManagerForm.token}` : '')
  const [shortlistUrl, setShortlistUrl] = useState(initialShortlistUrl)
  const [generatingShortlistLink, setGeneratingShortlistLink] = useState(false)
  const [generatingLink, setGeneratingLink] = useState(false)
  const [copying, setCopying] = useState(false)

  const [candidates, setCandidates] = useState<SerializedCandidate[]>(initialCandidates)
  const [consent, setConsent] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [evidenceExpanded, setEvidenceExpanded] = useState<Record<string, boolean>>({})
  const [detailsExpanded, setDetailsExpanded] = useState<Record<string, boolean>>({})
  const [evaluatingIds, setEvaluatingIds] = useState<Record<string, boolean>>({})
  const [evaluatingAll, setEvaluatingAll] = useState(false)
  const [togglingShortlistIds, setTogglingShortlistIds] = useState<Record<string, boolean>>({})
  const [deletingIds, setDeletingIds] = useState<Record<string, boolean>>({})
  const [editingContactId, setEditingContactId] = useState<string | null>(null)
  const [savingContactId, setSavingContactId] = useState<string | null>(null)
  const [contactDraft, setContactDraft] = useState({
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    contactLinkedin: '',
  })

  const [compareSelected, setCompareSelected] = useState<string[]>([])
  const [compareLimitHit, setCompareLimitHit] = useState(false)

  const [jdText, setJdText] = useState(initialJob.jdText ?? '')
  const [aiDisclosure, setAiDisclosure] = useState(initialJob.aiDisclosure)
  const [savingJd, setSavingJd] = useState(false)
  const [savingMatrix, setSavingMatrix] = useState(false)
  const [approving, setApproving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [currentStep, setCurrentStep] = useState<number>(() => {
    const step1 = Boolean(initialMatrix) || Boolean(initialJob.jdText)
    const step2 = initialJob.status === 'matrix_approved' || Boolean(initialMatrix?.isApproved)
    const step3 = initialCandidates.some((c) => c.assessment)
    if (!step1) return 1
    if (!step2) return 2
    if (!step3) return 3
    return 4
  })
  const [showAdvanced, setShowAdvanced] = useState(false)

  const applyMatrix = (next: MatrixData | null) => {
    setMatrix(next)
    setCriteria(next?.criteria ?? [])
  }

  const applyJob = (next: JobData) => {
    setJob(next)
    setJdText(next.jdText ?? '')
    setAiDisclosure(next.aiDisclosure)
  }

  const saveJd = async () => {
    setSavingJd(true)
    setError(null)
    try {
      const res = await fetch(`/api/jobs/${job.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jdText, aiDisclosure }),
      })
      if (!res.ok) throw new Error('save jd failed')
      const data = (await res.json()) as { job: JobData }
      setJob(data.job)
    } catch {
      setError(t('errorGeneric'))
    } finally {
      setSavingJd(false)
    }
  }

  const saveMatrix = async () => {
    setSavingMatrix(true)
    setError(null)
    try {
      const res = await fetch(`/api/jobs/${job.id}/matrix`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jdText,
          aiDisclosure,
          criteria: criteria.map((c) => ({
            name: c.name,
            requirementType: c.requirementType,
            weight: c.weight,
            expectedLevel: c.expectedLevel,
          })),
        }),
      })
      if (!res.ok) throw new Error('save matrix failed')
      const data = (await res.json()) as { job: JobData; matrix: MatrixData }
      applyJob(data.job)
      applyMatrix(data.matrix)
    } catch {
      setError(t('errorGeneric'))
    } finally {
      setSavingMatrix(false)
    }
  }

  const approve = async () => {
    if (approving) return
    setApproving(true)
    setError(null)
    try {
      const res = await fetch(`/api/jobs/${job.id}/matrix/approve`, { method: 'POST' })
      if (!res.ok) throw new Error('approve failed')
      const data = (await res.json()) as { job: JobData; matrix: MatrixData }
      applyJob(data.job)
      setMatrix((prev) => (prev ? { ...prev, isApproved: true, approvedAt: data.matrix.approvedAt } : prev))
      setCurrentStep(3)
    } catch {
      setError(t('errorGeneric'))
    } finally {
      setApproving(false)
    }
  }

  const generateManagerLink = async () => {
    if (generatingLink) return
    setGeneratingLink(true)
    setError(null)
    try {
      const res = await fetch(`/api/jobs/${job.id}/manager-link`, { method: 'POST' })
      if (!res.ok) throw new Error('manager link failed')
      const data = (await res.json()) as { form: ManagerIntakeFormData; url: string }
      setManagerForm(data.form)
      setManagerUrl(data.url)
    } catch {
      setError(t('errorGeneric'))
    } finally {
      setGeneratingLink(false)
    }
  }

  const copyManagerLink = async () => {
    if (!managerUrl || copying) return
    setCopying(true)
    setError(null)
    try {
      await navigator.clipboard.writeText(window.location.origin + managerUrl)
    } catch {
      setError(t('errorGeneric'))
    } finally {
      setCopying(false)
    }
  }

  const generateShortlistLink = async () => {
    if (generatingShortlistLink) return
    setGeneratingShortlistLink(true)
    setError(null)
    try {
      const res = await fetch(`/api/jobs/${job.id}/shortlist-link`, { method: 'POST' })
      const data = (await res.json()) as { ok: boolean; url?: string }
      if (res.ok && data.ok && data.url) {
        setShortlistUrl(data.url)
      } else {
        setError(t('noShortlistedHint'))
      }
    } catch {
      setError(t('errorGeneric'))
    } finally {
      setGeneratingShortlistLink(false)
    }
  }

  const copyShortlistLink = async () => {
    if (!shortlistUrl || copying) return
    setCopying(true)
    setError(null)
    try {
      await navigator.clipboard.writeText(window.location.origin + shortlistUrl)
    } catch {
      setError(t('errorGeneric'))
    } finally {
      setCopying(false)
    }
  }

  const toggleCandidateShortlist = async (candidateId: string, nextShortlisted: boolean) => {
    if (togglingShortlistIds[candidateId]) return
    setTogglingShortlistIds((prev) => ({ ...prev, [candidateId]: true }))
    setError(null)
    try {
      const res = await fetch(`/api/jobs/${job.id}/candidates/${candidateId}/shortlist`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shortlisted: nextShortlisted }),
      })
      if (!res.ok) throw new Error('toggle shortlist failed')
      const data = (await res.json()) as { candidate: SerializedCandidate }
      setCandidates((prev) => prev.map((c) => (c.id === candidateId ? data.candidate : c)))
    } catch {
      setError(t('errorGeneric'))
    } finally {
      setTogglingShortlistIds((prev) => ({ ...prev, [candidateId]: false }))
    }
  }

  const deleteCandidate = async (candidateId: string) => {
    if (deletingIds[candidateId]) return
    if (!window.confirm(t('confirmDeleteCandidate'))) return
    setDeletingIds((prev) => ({ ...prev, [candidateId]: true }))
    setError(null)
    try {
      const res = await fetch(`/api/jobs/${job.id}/candidates/${candidateId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('delete failed')
      setCandidates((prev) => prev.filter((c) => c.id !== candidateId))
      setCompareSelected((prev) => prev.filter((id) => id !== candidateId))
    } catch {
      setError(t('candidateDeleteError'))
    } finally {
      setDeletingIds((prev) => ({ ...prev, [candidateId]: false }))
    }
  }

  const updateCriterion = (id: string, patch: Partial<CriterionRow>) => {
    setCriteria((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)))
  }

  const startEditContact = (candidate: SerializedCandidate) => {
    setEditingContactId(candidate.id)
    setContactDraft({
      contactName: candidate.contactName ?? '',
      contactEmail: candidate.contactEmail ?? '',
      contactPhone: candidate.contactPhone ?? '',
      contactLinkedin: candidate.contactLinkedin ?? '',
    })
  }

  const cancelEditContact = () => {
    setEditingContactId(null)
    setContactDraft({
      contactName: '',
      contactEmail: '',
      contactPhone: '',
      contactLinkedin: '',
    })
  }

  const saveCandidateContact = async (candidateId: string) => {
    if (savingContactId) return
    setSavingContactId(candidateId)
    setError(null)
    try {
      const res = await fetch(`/api/jobs/${job.id}/candidates/${candidateId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contactName: contactDraft.contactName.trim() || null,
          contactEmail: contactDraft.contactEmail.trim() || null,
          contactPhone: contactDraft.contactPhone.trim() || null,
          contactLinkedin: contactDraft.contactLinkedin.trim() || null,
        }),
      })
      if (!res.ok) throw new Error('save contact failed')
      const data = (await res.json()) as { ok: boolean; candidate: SerializedCandidate }
      setCandidates((prev) => prev.map((c) => (c.id === candidateId ? data.candidate : c)))
      cancelEditContact()
    } catch {
      setError(t('errorGeneric'))
    } finally {
      setSavingContactId(null)
    }
  }

  const addCriterion = () => {
    setCriteria((prev) => [
      ...prev,
      {
        id: newId(),
        name: '',
        requirementType: 'must_have',
        weight: 1,
        expectedLevel: '',
        sortOrder: prev.length,
      },
    ])
  }

  const removeCriterion = (id: string) => {
    setCriteria((prev) => prev.filter((c) => c.id !== id))
  }

  const move = (index: number, direction: -1 | 1) => {
    setCriteria((prev) => {
      const target = index + direction
      if (target < 0 || target >= prev.length) return prev
      const next = [...prev]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next.map((c, i) => ({ ...c, sortOrder: i }))
    })
  }

  const toggleExpanded = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const toggleEvidence = (id: string) => {
    setEvidenceExpanded((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const toggleDetails = (id: string) => {
    setDetailsExpanded((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const toggleCompare = (id: string) => {
    setCompareSelected((prev) => {
      const result = toggleSelection(prev, id)
      setCompareLimitHit(result.rejected)
      return result.selected
    })
  }

  const openComparison = () => {
    if (!canCompare(compareSelected.length)) return
    router.push(`/workspace/jobs/${job.id}/compare?candidates=${compareSelected.join(',')}`)
  }

  type CandidateUiStatus = 'parsing' | 'ready' | 'analyzing' | 'done' | 'duplicate' | 'error'

  const candidateStatus = (candidate: SerializedCandidate): CandidateUiStatus => {
    if (candidate.status === 'parsing') return 'parsing'
    if (candidate.status === 'analyzing') return 'analyzing'
    if (candidate.status === 'error' && candidate.isDuplicate) return 'duplicate'
    if (candidate.status === 'error') return 'error'
    if (candidate.status === 'done') return 'done'
    return 'ready'
  }

  // Explain provider failures in the user's language instead of showing a
  // generic error after a long wait.
  const candidateErrorLabel = (candidate: SerializedCandidate): string => {
    switch (candidate.errorCode) {
      case 'ai_quota_exhausted':
        return t('cvErrorAiQuota')
      case 'ai_rate_limited':
        return t('cvErrorAiRateLimited')
      case 'ai_timeout':
        return t('cvErrorAiTimeout')
      case 'ai_unavailable':
        return t('cvErrorAiUnavailable')
      case 'matrix_not_approved':
        return t('cvMatrixNotApproved')
      default:
        return candidate.errorMessage || t('cvErrorGeneric')
    }
  }

  type ScreeningUiStatus = SerializedCandidate['screeningCallStatus']

  const screeningLabel = (status: ScreeningUiStatus): string => {
    if (status === 'in_progress') return t('screeningCallInProgress')
    if (status === 'completed') return t('screeningCallCompleted')
    return t('screeningCallNotStarted')
  }

  const screeningBadgeClass = (status: ScreeningUiStatus): string => {
    if (status === 'in_progress') return 'bg-[var(--color-warning-wash)] text-[var(--color-warning)]'
    if (status === 'completed') return 'bg-[var(--color-success-wash)] text-[var(--color-success)]'
    return 'bg-[var(--color-paper-2)] text-[var(--color-ink-2)]'
  }

  const openScreeningCall = (candidateId: string) => {
    router.push(`/workspace/jobs/${job.id}/candidates/${candidateId}/screening`)
  }

  const evaluateCandidate = async (candidateId: string) => {
    setEvaluatingIds((prev) => ({ ...prev, [candidateId]: true }))
    setError(null)
    setCandidates((prev) => prev.map((c) => (c.id === candidateId ? { ...c, status: 'analyzing' } : c)))
    try {
      const res = await fetch(`/api/jobs/${job.id}/candidates/${candidateId}/evaluate`, { method: 'POST' })
      const data = (await res.json()) as { ok: boolean; candidate?: SerializedCandidate; error?: string }
      if (data.ok && data.candidate) {
        const saved = data.candidate
        setCandidates((prev) => prev.map((c) => (c.id === candidateId ? saved : c)))
      } else if (data.candidate) {
        // Keep the server's specific error code so the card can explain
        // quota/timeout failures instead of a generic message.
        const failed = data.candidate
        setCandidates((prev) => prev.map((c) => (c.id === candidateId ? failed : c)))
      } else {
        const errorCode = data.error === 'matrix_not_approved' ? 'matrix_not_approved' : 'evaluation_failed'
        setCandidates((prev) =>
          prev.map((c) =>
            c.id === candidateId
              ? { ...c, status: 'error', errorCode, errorMessage: t('errorGeneric') }
              : c,
          ),
        )
      }
    } catch {
      setCandidates((prev) =>
        prev.map((c) =>
          c.id === candidateId
            ? { ...c, status: 'error', errorCode: 'evaluation_failed', errorMessage: t('errorGeneric') }
            : c,
        ),
      )
    } finally {
      setEvaluatingIds((prev) => ({ ...prev, [candidateId]: false }))
    }
  }

  const evaluateReady = async () => {
    const ready = candidates.filter((c) => c.status === 'ready')
    if (ready.length === 0 || evaluatingAll) return
    setEvaluatingAll(true)
    setError(null)
    // Evaluate sequentially so concurrent request bursts never trip provider rate limits,
    // while each ready CV is still processed independently so one failure never blocks the rest.
    for (const c of ready) {
      await evaluateCandidate(c.id)
    }
    setEvaluatingAll(false)
    setCurrentStep(4)
  }

  const evidenceCounts = (candidate: SerializedCandidate) => {
    const counts = { demonstrated: 0, claimed: 0, notFound: 0 }
    for (const result of candidate.assessment?.criterionResults ?? []) {
      if (result.effectiveEvidenceLevel === 'Demonstrated') counts.demonstrated += 1
      else if (result.effectiveEvidenceLevel === 'Claimed') counts.claimed += 1
      else counts.notFound += 1
    }
    return counts
  }

  const readyCount = candidates.filter((c) => c.status === 'ready').length
  const evaluatedCount = candidates.filter((c) => c.status === 'done' && c.assessment !== null).length
  const shortlistedCount = candidates.filter((c) => c.decisionCard?.isShortlisted).length

  const uploadFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0 || !consent) return
    const files = Array.from(fileList)
    setUploading(true)
    setError(null)

    const placeholders = files.map((file) => {
      const tempId = `temp_${newId()}`
      const placeholder: SerializedCandidate = {
        id: tempId,
        jobId: job.id,
        fileName: file.name,
        mimeType: file.type || 'application/octet-stream',
        fileSize: file.size,
        status: 'parsing',
        errorCode: null,
        errorMessage: null,
        isDuplicate: false,
        duplicateOfCandidateId: null,
        rawTextLength: null,
        blindText: null,
        contactName: null,
        contactEmail: null,
        contactPhone: null,
        contactLinkedin: null,
        redactionStats: { count: 0, categories: [] },
        storagePath: '',
        consentConfirmed: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        assessment: null,
        screeningCallStatus: 'not_started',
        overridesCount: 0,
        decisionCard: null,
      }
      return { tempId, file, placeholder }
    })

    setCandidates((prev) => [...prev, ...placeholders.map((p) => p.placeholder)])

    // Process each file independently and in order so a duplicate is detected
    // after its original, and a corrupt file never blocks the valid ones.
    for (const { tempId, file } of placeholders) {
      const body = new FormData()
      body.append('file', file)
      body.append('consentConfirmed', 'true')
      try {
        const res = await fetch(`/api/jobs/${job.id}/candidates/upload`, { method: 'POST', body })
        const data = (await res.json()) as { ok: boolean; candidate?: SerializedCandidate }
        if (data.ok && data.candidate) {
          const saved = data.candidate
          setCandidates((prev) => prev.map((c) => (c.id === tempId ? saved : c)))
        } else {
          setCandidates((prev) =>
            prev.map((c) =>
              c.id === tempId
                ? { ...c, status: 'error', errorCode: 'upload_failed', errorMessage: t('errorGeneric') }
                : c,
            ),
          )
        }
      } catch {
        setCandidates((prev) =>
          prev.map((c) =>
            c.id === tempId
              ? { ...c, status: 'error', errorCode: 'upload_failed', errorMessage: t('errorGeneric') }
              : c,
          ),
        )
      }
    }

    setUploading(false)
  }

  const isApproved = job.status === 'matrix_approved' || Boolean(matrix?.isApproved)
  const languageLabel = job.uiLanguage === 'ar' ? 'العربية' : 'English'
  const totalWeight = criteria.reduce((sum, c) => sum + (Number(c.weight) || 0), 0)

  // Mirror the server ranking for the live view: evaluated candidates first
  // (by effective overall match descending), then ready, then the rest.
  const rankById = new Map<string, number>()
  ;[...candidates]
    .filter((c) => c.assessment)
    .sort((a, b) => (b.assessment?.effectiveOverallMatch ?? 0) - (a.assessment?.effectiveOverallMatch ?? 0))
    .forEach((c, index) => rankById.set(c.id, index + 1))

  const orderedCandidates = [...candidates].sort((a, b) => {
    const bucket = (c: SerializedCandidate) => (c.assessment ? 0 : c.status === 'ready' ? 1 : 2)
    const bucketDiff = bucket(a) - bucket(b)
    if (bucketDiff !== 0) return bucketDiff
    const rankA = rankById.get(a.id) ?? Number.MAX_SAFE_INTEGER
    const rankB = rankById.get(b.id) ?? Number.MAX_SAFE_INTEGER
    return rankA - rankB
  })
  const managerStatusLabel =
    managerForm?.status === 'completed'
      ? t('managerIntakeStatusCompleted')
      : managerForm?.status === 'skipped_with_assumptions'
        ? t('managerIntakeStatusSkipped')
        : t('managerIntakeStatusPending')

  const steps: StepItem[] = [
    { n: 1, label: t('stepRole'), done: Boolean(matrix) || Boolean(job.jdText) },
    { n: 2, label: t('stepRequirements'), done: isApproved },
    { n: 3, label: t('stepCvs'), done: evaluatedCount > 0 },
    { n: 4, label: t('stepCandidates'), done: false },
  ]

  return (
    <AppShell email={email} jobTitle={job.title}>
      <div className="workspace-page">
        <div className="mx-auto w-full max-w-5xl">
          <div className="flex flex-col gap-3">
            <Link href="/workspace" className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-[var(--color-muted)] hover:text-[var(--color-accent)]">
              <ArrowLeft size={14} className="rtl:-scale-x-100" />
              {t('backToWorkspace')}
            </Link>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <h1 className="workspace-heading truncate">{job.title}</h1>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="badge bg-[var(--color-paper-2)] text-[var(--color-ink-2)]">
                    <Languages size={12} />
                    {t('generationLanguage')}: {languageLabel}
                  </span>
                  {isApproved ? (
                    <span data-testid="approved-badge" className="badge bg-[var(--color-success-wash)] text-[var(--color-success)]">
                      <ShieldCheck size={13} />
                      {t('approvedBadge')}
                      {job.approvedMatrixVersion ? ` · ${t('versionLabel', { version: job.approvedMatrixVersion })}` : ''}
                    </span>
                  ) : (
                    <span className="badge bg-[var(--color-warning-wash)] text-[var(--color-warning)]">{t('jobStatusDraft')}</span>
                  )}
                </div>
              </div>
            </div>

            <Stepper steps={steps} current={currentStep} onSelect={setCurrentStep} />

            {error && (
              <p role="alert" className="rounded-[var(--radius-input)] border border-[var(--color-error)] bg-[var(--color-error-wash)] px-4 py-2 text-sm text-[var(--color-error)]">
                {error}
              </p>
            )}

            {currentStep === 1 && (
              <section className="card flex flex-col p-4">
                <div className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-accent-wash)] text-[var(--color-accent)]">
                    <Link2 size={17} />
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold text-[var(--color-ink)]">{t('managerIntakeTitle')}</h2>
                    <p className="text-xs text-[var(--color-muted)]">{t('stepRoleHint')}</p>
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[var(--color-muted)]">{t('managerChatIntro')}</p>

                {managerUrl ? (
                  <div className="mt-3">
                    <label className="text-xs font-semibold text-[var(--color-ink-2)]">{t('managerIntakeLinkLabel')}</label>
                    <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                      <input
                        data-testid="manager-link"
                        readOnly
                        value={managerUrl}
                        aria-label={t('managerIntakeLinkLabel')}
                        className="input-field flex-1 bg-[var(--color-paper-2)] text-xs"
                      />
                      <button type="button" onClick={copyManagerLink} disabled={copying} className="btn-secondary">
                        {copying ? <Loader2 size={15} className="animate-spin" /> : <Copy size={15} />}
                        {t('managerIntakeCopy')}
                      </button>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span
                        data-testid="manager-status"
                        className={`badge ${
                          managerForm?.status === 'completed'
                            ? 'bg-[var(--color-success-wash)] text-[var(--color-success)]'
                            : managerForm?.status === 'skipped_with_assumptions'
                              ? 'bg-[var(--color-paper-2)] text-[var(--color-ink-2)]'
                              : 'bg-[var(--color-warning-wash)] text-[var(--color-warning)]'
                        }`}
                      >
                        {managerStatusLabel}
                      </span>
                    </div>
                    {managerForm?.status === 'completed' && (
                      <p className="mt-3 flex items-center gap-1.5 rounded-[var(--radius-input)] bg-[var(--color-success-wash)] px-4 py-2 text-xs font-medium text-[var(--color-success)]">
                        <Check size={14} />
                        {t('managerChatCompletedNote')}
                      </p>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    data-testid="generate-manager-link"
                    onClick={generateManagerLink}
                    disabled={generatingLink}
                    className="btn-primary mt-3 w-full sm:w-auto"
                  >
                    {generatingLink ? <Loader2 size={16} className="animate-spin" /> : <Link2 size={16} />}
                    {generatingLink ? t('managerIntakeGenerating') : t('managerIntakeGenerate')}
                  </button>
                )}
              </section>
            )}

            {currentStep === 2 && (
              <>

              <section className="card flex flex-col p-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-[var(--color-ink)]">{t('jobDescription')}</h2>
                  <button type="button" onClick={saveJd} disabled={savingJd} className="btn-secondary min-h-11 px-3 py-1 text-xs">
                    {savingJd ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                    {t('saveJd')}
                  </button>
                </div>

                <textarea
                  data-testid="jd-text"
                  value={jdText}
                  onChange={(e) => setJdText(e.target.value)}
                  placeholder={t('jdPlaceholder')}
                  aria-label={t('jobDescription')}
                  className="input-field mt-3 min-h-56 flex-1 resize-y leading-relaxed"
                />

                <label className="mt-3 flex items-start gap-2.5 rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3">
                  <input
                    type="checkbox"
                    checked={aiDisclosure}
                    onChange={(e) => setAiDisclosure(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-[var(--color-rule-2)] text-[var(--color-accent)] focus:ring-[var(--color-accent)]"
                  />
                  <span>
                    <span className="block text-xs font-semibold text-[var(--color-ink)]">{t('aiDisclosureLabel')}</span>
                    <span className="mt-0.5 block text-xs text-[var(--color-muted)]">{t('aiDisclosureHint')}</span>
                  </span>
                </label>
              </section>

            <section className="card p-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-[var(--color-ink)]">{t('evaluationMatrix')}</h2>
                  <p className="text-xs text-[var(--color-muted)]">
                    {matrix ? t('versionLabel', { version: matrix.version }) : t('matrixEmpty')}
                    {criteria.length > 0 ? ` · ${t('criteriaCount', { count: criteria.length })}` : ''}
                    {criteria.length > 0 ? ` · ${t('totalWeight', { weight: totalWeight })}` : ''}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" onClick={saveMatrix} disabled={savingMatrix} className="btn-secondary">
                    {savingMatrix ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                    {t('saveDraft')}
                  </button>
                  <button
                    type="button"
                    data-testid="approve-matrix"
                    onClick={approve}
                    disabled={approving || criteria.length === 0}
                    className="btn-primary"
                  >
                    {approving ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
                    {t('approveMatrix')}
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {criteria.length === 0 ? (
                  <p className="rounded-[var(--radius-input)] bg-[var(--color-paper-2)] px-4 py-8 text-center text-sm text-[var(--color-muted)]">{t('matrixEmpty')}</p>
                ) : (
                  criteria.map((criterion, index) => (
                    <div
                      key={criterion.id}
                      data-testid="criterion-row"
                      className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-3"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                        <div className="flex shrink-0 items-center gap-1">
                          <span className="flex h-6 w-6 items-center justify-center rounded-[var(--radius-input)] bg-[var(--color-accent-wash)] text-xs font-semibold text-[var(--color-accent)] tabular-nums">
                            {index + 1}
                          </span>
                          <div className="flex flex-col">
                            <button
                              type="button"
                              aria-label={t('moveUp')}
                              onClick={() => move(index, -1)}
                              disabled={index === 0}
                              className="flex min-h-10 min-w-10 items-center justify-center rounded-[var(--radius-input)] text-[var(--color-muted)] transition-[color,background-color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-accent)] disabled:opacity-30"
                            >
                              <ChevronUp size={14} />
                            </button>
                            <button
                              type="button"
                              aria-label={t('moveDown')}
                              onClick={() => move(index, 1)}
                              disabled={index === criteria.length - 1}
                              className="flex min-h-10 min-w-10 items-center justify-center rounded-[var(--radius-input)] text-[var(--color-muted)] transition-[color,background-color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-accent)] disabled:opacity-30"
                            >
                              <ChevronDown size={14} />
                            </button>
                          </div>
                        </div>

                        <div className="grid flex-1 gap-2 sm:grid-cols-2">
                          <input
                            value={criterion.name}
                            onChange={(e) => updateCriterion(criterion.id, { name: e.target.value })}
                            placeholder={t('criterionName')}
                            aria-label={t('criterionName')}
                            className="input-field sm:col-span-2"
                          />
                          <select
                            value={criterion.requirementType}
                            onChange={(e) =>
                              updateCriterion(criterion.id, {
                                requirementType: e.target.value as 'must_have' | 'nice_to_have',
                              })
                            }
                            aria-label={t('requirementType')}
                            className="input-field"
                          >
                            <option value="must_have">{t('mustHave')}</option>
                            <option value="nice_to_have">{t('niceToHave')}</option>
                          </select>
                          <input
                            type="number"
                            min={1}
                            max={100}
                            value={criterion.weight}
                            onChange={(e) => updateCriterion(criterion.id, { weight: Number(e.target.value) })}
                            aria-label={t('weight')}
                            className="input-field"
                          />
                          <input
                            value={criterion.expectedLevel}
                            onChange={(e) => updateCriterion(criterion.id, { expectedLevel: e.target.value })}
                            placeholder={t('expectedLevel')}
                            aria-label={t('expectedLevel')}
                            className="input-field sm:col-span-2"
                          />
                        </div>

                        <button
                          type="button"
                          aria-label={t('remove')}
                          onClick={() => removeCriterion(criterion.id)}
                          className="flex min-h-11 min-w-11 items-center justify-center self-start rounded-[var(--radius-input)] border border-[var(--color-error)] p-2 text-[var(--color-error)] transition-[background-color,color,border-color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-[var(--color-error-wash)]"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <button type="button" onClick={addCriterion} className="btn-secondary mt-3 w-full sm:w-auto">
                <Plus size={16} />
                {t('addCriterion')}
              </button>

              {isApproved && (
                <p className="mt-3 flex items-center gap-1.5 rounded-[var(--radius-input)] bg-[var(--color-success-wash)] px-4 py-2 text-xs font-medium text-[var(--color-success)]">
                  <Check size={14} />
                  {t('matrixApprovedNote')}
                </p>
              )}
            </section>
              </>
            )}

            {currentStep === 3 && (
            <section data-testid="cv-upload-section" className="card p-4">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-accent-wash)] text-[var(--color-accent)]">
                  <ShieldOff size={19} />
                </span>
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-[var(--color-ink)]">{t('cvUploadTitle')}</h2>
                  <p className="mt-0.5 text-xs text-[var(--color-muted)]">{t('cvUploadSubtitle')}</p>
                </div>
              </div>

              {!isApproved && (
                <p
                  data-testid="cv-matrix-notice"
                  className="mt-3 flex items-center gap-1.5 rounded-[var(--radius-input)] border border-[var(--color-warning)] bg-[var(--color-warning-wash)] px-4 py-2 text-xs font-medium text-[var(--color-warning)]"
                >
                  <AlertTriangle size={14} />
                  {t('cvMatrixNotApproved')}
                </p>
              )}

              <label
                className={`mt-3 flex items-start gap-2.5 rounded-[var(--radius-input)] border p-3 ${
                  isApproved ? 'border-[var(--color-rule)] bg-[var(--color-paper-2)]' : 'border-[var(--color-rule)] bg-[var(--color-paper-2)] opacity-60'
                }`}
              >
                <input
                  type="checkbox"
                  data-testid="cv-consent"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  disabled={!isApproved}
                  className="mt-0.5 h-4 w-4 rounded border-[var(--color-rule-2)] text-[var(--color-accent)] focus:ring-[var(--color-accent)]"
                />
                <span>
                  <span className="block text-xs font-semibold text-[var(--color-ink)]">{t('cvConsentLabel')}</span>
                  <span className="mt-0.5 block text-xs text-[var(--color-muted)]">{t('cvConsentHint')}</span>
                </span>
              </label>

              <div className="mt-3">
                <label
                  htmlFor="cv-file-input"
                  className={`btn-secondary w-full justify-center sm:w-auto ${!consent || !isApproved ? 'pointer-events-none opacity-50' : 'cursor-pointer'}`}
                >
                  {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                  {uploading ? t('cvUploading') : t('cvUploadCta')}
                </label>
                <input
                  id="cv-file-input"
                  data-testid="cv-file-input"
                  type="file"
                  accept=".pdf,.docx"
                  multiple
                  disabled={!consent || !isApproved || uploading}
                  onChange={(e) => {
                    void uploadFiles(e.target.files)
                    e.target.value = ''
                  }}
                  className="sr-only"
                />
                <p className="mt-1.5 text-xs text-[var(--color-muted)]">{t('cvDropHint')}</p>
              </div>

              {isApproved && readyCount > 0 && (
                <div className="mt-3">
                  <button
                    type="button"
                    data-testid="evaluate-ready"
                    onClick={evaluateReady}
                    disabled={evaluatingAll}
                    className="btn-primary w-full sm:w-auto"
                  >
                    {evaluatingAll ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                    {evaluatingAll ? t('evaluating') : t('evaluateReady')}
                  </button>
                </div>
              )}
            </section>
            )}

            {currentStep === 4 && (
            <section data-testid="cv-upload-section" className="card p-4">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-accent-wash)] text-[var(--color-accent)]">
                  <Award size={19} />
                </span>
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-[var(--color-ink)]">{t('stepCandidates')}</h2>
                  <p className="mt-0.5 text-xs text-[var(--color-muted)]">{t('stepCandidatesHint')}</p>
                </div>
              </div>

              {evaluatedCount > 0 && (
                <section
                  data-testid="shareable-shortlist-bar"
                  className="mt-4 flex flex-col gap-3 rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-accent-wash)] p-3.5"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[var(--color-ink)]">
                        <Link2 size={15} className="text-[var(--color-accent)]" />
                        {t('shortlistBarTitle')}
                        {shortlistedCount > 0 && (
                          <span data-testid="shortlisted-count-badge" className="badge bg-[var(--color-accent-wash)] text-[var(--color-accent-deep)]">
                            {t('shortlistedCount', { count: shortlistedCount })}
                          </span>
                        )}
                      </h3>
                      <p className="mt-0.5 text-xs text-[var(--color-muted)]">{t('shortlistBarDesc')}</p>
                    </div>
                    <button
                      type="button"
                      data-testid="generate-shortlist-link"
                      onClick={generateShortlistLink}
                      disabled={generatingShortlistLink || shortlistedCount === 0}
                      className="btn-primary shrink-0"
                    >
                      {generatingShortlistLink ? <Loader2 size={16} className="animate-spin" /> : <Link2 size={16} />}
                      {generatingShortlistLink ? t('generatingShortlistLink') : t('generateShortlistLink')}
                    </button>
                  </div>

                  {shortlistedCount === 0 && (
                    <p data-testid="shortlist-empty-hint" className="text-xs text-[var(--color-warning)]">
                      {t('noShortlistedHint')}
                    </p>
                  )}

                  {shortlistUrl && (
                    <div>
                      <label className="text-xs font-semibold text-[var(--color-ink-2)]">{t('shortlistLinkLabel')}</label>
                      <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                        <input
                          data-testid="shortlist-link"
                          readOnly
                          value={shortlistUrl}
                          aria-label={t('shortlistLinkLabel')}
                          className="input-field flex-1 bg-[var(--color-paper)] text-xs"
                        />
                        <button
                          type="button"
                          data-testid="copy-shortlist-link"
                          onClick={copyShortlistLink}
                          disabled={copying}
                          className="btn-secondary"
                        >
                          {copying ? <Loader2 size={15} className="animate-spin" /> : <Copy size={15} />}
                          {t('shortlistCopy')}
                        </button>
                      </div>
                    </div>
                  )}
                </section>
              )}

              {evaluatedCount > 0 && (
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => setShowAdvanced((v) => !v)}
                    aria-expanded={showAdvanced}
                    className="flex min-h-11 w-full items-center justify-between gap-2 rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper)] px-3.5 py-2.5 text-xs font-semibold text-[var(--color-ink-2)] transition-[background-color,border-color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-[var(--color-paper-2)]"
                  >
                    <span className="flex items-center gap-1.5">
                      <Columns3 size={14} />
                      {t('advancedOptions')}
                    </span>
                    {showAdvanced ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>
                  {showAdvanced && (
                    <div
                      data-testid="compare-toolbar"
                      className="mt-2 flex flex-col gap-2 rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 flex-col gap-1">
                        <span data-testid="compare-count" className="text-xs font-semibold text-[var(--color-ink)]">
                          {t('compareSelectedCount', { selected: compareSelected.length, max: MAX_COMPARE })}
                        </span>
                        {compareSelected.length < MIN_COMPARE && (
                          <span data-testid="compare-min-hint" className="text-xs text-[var(--color-muted)]">
                            {t('compareMinHint', { min: MIN_COMPARE })}
                          </span>
                        )}
                        {compareLimitHit && (
                          <span data-testid="compare-max-hint" role="alert" className="text-xs font-medium text-[var(--color-error)]">
                            {t('compareMaxHint', { max: MAX_COMPARE })}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        data-testid="compare-open"
                        onClick={openComparison}
                        disabled={!canCompare(compareSelected.length)}
                        className="btn-primary shrink-0"
                      >
                        <Columns3 size={16} />
                        {t('compareOpen')}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {candidates.some((c) => c.status === 'analyzing') && (
                <p data-testid="analyzing-hint" className="mt-4 flex items-center gap-1.5 text-xs text-[var(--color-muted)]">
                  <Loader2 size={13} className="animate-spin" />
                  {t('cvAnalyzingHint')}
                </p>
              )}

              <div className="mt-4 space-y-2">
                {candidates.length === 0 ? (
                  <p className="rounded-[var(--radius-input)] bg-[var(--color-paper-2)] px-4 py-6 text-center text-sm text-[var(--color-muted)]">{t('cvEmpty')}</p>
                ) : (
                  orderedCandidates.map((candidate) => {
                    const status = candidateStatus(candidate)
                    const statusConfig = {
                      parsing: { label: t('cvStatusParsing'), className: 'bg-[var(--color-paper-2)] text-[var(--color-ink-2)]', icon: Loader2 },
                      ready: { label: t('cvStatusReady'), className: 'bg-[var(--color-success-wash)] text-[var(--color-success)]', icon: CheckCircle2 },
                      analyzing: { label: t('cvStatusAnalyzing'), className: 'bg-[var(--color-accent-wash)] text-[var(--color-accent-deep)]', icon: Loader2 },
                      done: { label: t('cvStatusDone'), className: 'bg-[var(--color-success-wash)] text-[var(--color-success)]', icon: CheckCircle2 },
                      duplicate: { label: t('cvStatusDuplicate'), className: 'bg-[var(--color-warning-wash)] text-[var(--color-warning)]', icon: Copy },
                      error: { label: t('cvStatusError'), className: 'bg-[var(--color-error-wash)] text-[var(--color-error)]', icon: XCircle },
                    }[status]
                    const StatusIcon = statusConfig.icon
                    const isExpanded = Boolean(expanded[candidate.id])
                    const isEvidenceOpen = Boolean(evidenceExpanded[candidate.id])
                    const isEvaluating = Boolean(evaluatingIds[candidate.id]) || status === 'analyzing'
                    const rank = rankById.get(candidate.id)
                    const assessment = candidate.assessment
                    const counts = evidenceCounts(candidate)
                    const evidenceBadge = (level: 'Demonstrated' | 'Claimed' | 'Not found') => {
                      const config = {
                        Demonstrated: { label: t('evidenceLevelDemonstrated'), className: 'bg-[var(--color-success-wash)] text-[var(--color-success)]' },
                        Claimed: { label: t('evidenceLevelClaimed'), className: 'bg-[var(--color-warning-wash)] text-[var(--color-warning)]' },
                        'Not found': { label: t('evidenceLevelNotFound'), className: 'bg-[var(--color-error-wash)] text-[var(--color-error)]' },
                      }[level]
                      return (
                        <span data-testid="evidence-level" data-level={level} className={`badge ${config.className}`}>
                          {config.label}
                        </span>
                      )
                    }
                    return (
                      <div
                        key={candidate.id}
                        data-testid="candidate-card"
                        data-status={status}
                        className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-3"
                      >
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                          <div className="flex min-w-0 items-center gap-2">
                            {status === 'done' && assessment ? (
                              <input
                                type="checkbox"
                                data-testid="compare-select"
                                checked={compareSelected.includes(candidate.id)}
                                onChange={() => toggleCompare(candidate.id)}
                                aria-label={t('compareSelectLabel')}
                                className="h-4 w-4 shrink-0 rounded border-[var(--color-rule-2)] text-[var(--color-accent)] focus:ring-[var(--color-accent)]"
                              />
                            ) : null}
                            {rank ? (
                              <span data-testid="candidate-rank" className="badge bg-[var(--color-accent)] text-[var(--color-accent-ink)] tabular-nums">
                                <Award size={13} />
                                {t('rankLabel', { rank })}
                              </span>
                            ) : null}
                            <FileText size={16} className="shrink-0 text-[var(--color-muted)]" />
                            <span className="truncate text-sm font-medium text-[var(--color-ink)]">{candidate.fileName}</span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {assessment && (
                              <span data-testid="candidate-match" className="badge bg-[var(--color-accent-wash)] text-[var(--color-accent-deep)] tabular-nums">
                                {t('overallMatch')}: {t('matchScore', { score: assessment.effectiveOverallMatch })}
                              </span>
                            )}
                            <span data-testid="candidate-status" className={`badge ${statusConfig.className}`}>
                              <StatusIcon
                                size={13}
                                className={status === 'parsing' || status === 'analyzing' ? 'animate-spin' : ''}
                              />
                              {statusConfig.label}
                            </span>
                            {!candidate.id.startsWith('temp_') && (
                              <button
                                type="button"
                                data-testid="candidate-delete"
                                onClick={() => deleteCandidate(candidate.id)}
                                disabled={Boolean(deletingIds[candidate.id])}
                                aria-label={t('deleteCandidate')}
                                title={t('deleteCandidate')}
                                className="flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-input)] text-[var(--color-muted)] transition-[background-color,color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-[var(--color-error-wash)] hover:text-[var(--color-error)] disabled:opacity-50"
                              >
                                {deletingIds[candidate.id] ? (
                                  <Loader2 size={14} className="animate-spin" />
                                ) : (
                                  <Trash2 size={14} />
                                )}
                              </button>
                            )}
                          </div>
                        </div>

                        {assessment && assessment.missingMustHaves.length > 0 && (
                          <p
                            data-testid="candidate-missing-must-have"
                            className="mt-2 flex items-start gap-1.5 rounded-[var(--radius-input)] border border-[var(--color-error)] bg-[var(--color-error-wash)] px-3 py-1.5 text-xs font-medium text-[var(--color-error)]"
                          >
                            <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                            <span>
                              {t('missingMustHavesCount', { count: assessment.missingMustHaves.length })}: {' '}
                              {assessment.missingMustHaves.join(', ')}
                            </span>
                          </p>
                        )}

                        {status === 'duplicate' && (
                          <p className="mt-2 text-xs text-[var(--color-warning)]">{t('cvErrorDuplicate')}</p>
                        )}
                        {status === 'error' && !candidate.isDuplicate && (
                          <p className="mt-2 text-xs text-[var(--color-error)]">
                            {candidateErrorLabel(candidate)}
                          </p>
                        )}

                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          {(status === 'ready' ||
                            status === 'done' ||
                            (status === 'error' && candidate.blindText)) && (
                            <button
                              type="button"
                              data-testid="candidate-evaluate"
                              onClick={() => evaluateCandidate(candidate.id)}
                              disabled={isEvaluating || evaluatingAll || !isApproved}
                              title={!isApproved ? t('cvMatrixNotApproved') : undefined}
                              className="btn-secondary min-h-11 px-3 py-1 text-xs"
                            >
                              {isEvaluating ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                              {status === 'ready' ? t('evaluateCta') : t('reEvaluateCta')}
                            </button>
                          )}
                            {!candidate.id.startsWith('temp_') && (
                              <a
                                href={`/api/jobs/${job.id}/candidates/${candidate.id}/cv`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-secondary min-h-11 px-3 py-1 text-xs"
                              >
                                <FileText size={14} />
                                {t('viewCv')}
                              </a>
                            )}
                            {assessment && (
                              <>
                                {candidate.decisionCard?.isShortlisted && (
                                  <span
                                    data-testid="candidate-shortlisted-badge"
                                    className="badge bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                                  >
                                    <Award size={13} />
                                    {t('shortlistedBadge')}
                                  </span>
                                )}
                                <button
                                  type="button"
                                  data-testid="shortlist-toggle"
                                  aria-pressed={Boolean(candidate.decisionCard?.isShortlisted)}
                                  onClick={() =>
                                    toggleCandidateShortlist(
                                      candidate.id,
                                      !candidate.decisionCard?.isShortlisted,
                                    )
                                  }
                                  disabled={Boolean(togglingShortlistIds[candidate.id])}
                                  className={
                                    candidate.decisionCard?.isShortlisted
                                      ? 'btn-primary min-h-11 px-3 py-1 text-xs'
                                      : 'btn-secondary min-h-11 px-3 py-1 text-xs'
                                  }
                                >
                                  {togglingShortlistIds[candidate.id] ? (
                                    <Loader2 size={14} className="animate-spin" />
                                  ) : (
                                    <Star size={14} />
                                  )}
                                  {candidate.decisionCard?.isShortlisted
                                    ? t('removeFromShortlist')
                                    : t('addToShortlist')}
                                </button>
                                <button
                                  type="button"
                                  data-testid="open-screening-call"
                                  onClick={() => openScreeningCall(candidate.id)}
                                  className="btn-secondary min-h-11 px-3 py-1 text-xs"
                                >
                                  <Phone size={14} />
                                  {t('openScreeningCall')}
                                </button>
                              </>
                            )}
                        </div>

                        <button
                          type="button"
                          data-testid="candidate-details-toggle"
                          onClick={() => toggleDetails(candidate.id)}
                          aria-expanded={Boolean(detailsExpanded[candidate.id])}
                          className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-xs font-medium text-[var(--color-muted)] transition-[color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--color-accent)]"
                        >
                          {detailsExpanded[candidate.id] ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                          {t('detailsToggle')}
                        </button>

                        {detailsExpanded[candidate.id] && (
                          <div className="mt-2 space-y-3">
                            {!candidate.id.startsWith('temp_') && (
                              <div
                                data-testid="candidate-contact-panel"
                                className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3"
                              >
                                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                  <h4 className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-ink)]">
                                    <Phone size={13} className="text-[var(--color-accent)]" />
                                    {t('candidateContactTitle')}
                                  </h4>
                                  {editingContactId !== candidate.id && (
                                    <button
                                      type="button"
                                      onClick={() => startEditContact(candidate)}
                                      className="inline-flex min-h-11 w-fit items-center gap-1.5 rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 text-xs font-medium text-[var(--color-ink-2)] transition-[background-color,border-color,color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
                                    >
                                      <Save size={13} />
                                      {t('editCandidateContact')}
                                    </button>
                                  )}
                                </div>

                                {editingContactId === candidate.id ? (
                                  <div className="mt-2.5 space-y-2.5">
                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                      <div>
                                        <label className="mb-1 block text-[11px] font-medium text-[var(--color-ink-2)]">
                                          {t('candidateContactName')}
                                        </label>
                                        <input
                                          value={contactDraft.contactName}
                                          onChange={(e) =>
                                            setContactDraft((prev) => ({ ...prev, contactName: e.target.value }))
                                          }
                                          placeholder={t('candidateContactNamePlaceholder')}
                                          className="input-field min-h-11 text-xs"
                                        />
                                      </div>
                                      <div>
                                        <label className="mb-1 block text-[11px] font-medium text-[var(--color-ink-2)]">
                                          {t('candidateContactEmail')}
                                        </label>
                                        <input
                                          type="email"
                                          dir="ltr"
                                          value={contactDraft.contactEmail}
                                          onChange={(e) =>
                                            setContactDraft((prev) => ({ ...prev, contactEmail: e.target.value }))
                                          }
                                          placeholder="name@example.com"
                                          className="input-field min-h-11 text-xs"
                                        />
                                      </div>
                                      <div>
                                        <label className="mb-1 block text-[11px] font-medium text-[var(--color-ink-2)]">
                                          {t('candidateContactPhone')}
                                        </label>
                                        <input
                                          type="tel"
                                          dir="ltr"
                                          value={contactDraft.contactPhone}
                                          onChange={(e) =>
                                            setContactDraft((prev) => ({ ...prev, contactPhone: e.target.value }))
                                          }
                                          placeholder="+966 5X XXX XXXX"
                                          className="input-field min-h-11 text-xs"
                                        />
                                      </div>
                                      <div>
                                        <label className="mb-1 block text-[11px] font-medium text-[var(--color-ink-2)]">
                                          {t('candidateContactLinkedin')}
                                        </label>
                                        <input
                                          type="url"
                                          dir="ltr"
                                          value={contactDraft.contactLinkedin}
                                          onChange={(e) =>
                                            setContactDraft((prev) => ({ ...prev, contactLinkedin: e.target.value }))
                                          }
                                          placeholder="https://linkedin.com/in/..."
                                          className="input-field min-h-11 text-xs"
                                        />
                                      </div>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() => saveCandidateContact(candidate.id)}
                                        disabled={Boolean(savingContactId)}
                                        className="btn-primary min-h-11 px-3 py-1 text-xs"
                                      >
                                        {savingContactId === candidate.id ? (
                                          <Loader2 size={14} className="animate-spin" />
                                        ) : (
                                          <Save size={14} />
                                        )}
                                        {savingContactId === candidate.id ? t('saving') : t('saveCandidateContact')}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={cancelEditContact}
                                        disabled={Boolean(savingContactId)}
                                        className="btn-secondary min-h-11 px-3 py-1 text-xs"
                                      >
                                        {t('cancelEdit')}
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <dl className="mt-2 grid grid-cols-1 gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2">
                                    <div className="flex min-w-0 items-center gap-2">
                                      <dt className="shrink-0 text-[var(--color-muted)]">{t('candidateContactName')}:</dt>
                                      <dd className="truncate font-medium text-[var(--color-ink)]">
                                        {candidate.contactName || '—'}
                                      </dd>
                                    </div>
                                    <div className="flex min-w-0 items-center gap-2">
                                      <dt className="shrink-0 text-[var(--color-muted)]">{t('candidateContactEmail')}:</dt>
                                      <dd className="truncate font-medium text-[var(--color-ink)]" dir="ltr">
                                        {candidate.contactEmail || '—'}
                                      </dd>
                                    </div>
                                    <div className="flex min-w-0 items-center gap-2">
                                      <dt className="shrink-0 text-[var(--color-muted)]">{t('candidateContactPhone')}:</dt>
                                      <dd className="truncate font-medium text-[var(--color-ink)] tabular-nums" dir="ltr">
                                        {candidate.contactPhone || '—'}
                                      </dd>
                                    </div>
                                    <div className="flex min-w-0 items-center gap-2">
                                      <dt className="shrink-0 text-[var(--color-muted)]">{t('candidateContactLinkedin')}:</dt>
                                      <dd className="truncate font-medium text-[var(--color-ink)]" dir="ltr">
                                        {candidate.contactLinkedin || '—'}
                                      </dd>
                                    </div>
                                  </dl>
                                )}
                                <p className="mt-2 text-[11px] leading-relaxed text-[var(--color-muted)]">
                                  {t('candidateContactPrivacyNote')}
                                </p>
                              </div>
                            )}

                            <div className="flex flex-wrap items-center gap-2">
                              {assessment && assessment.effectiveOverallMatch !== assessment.aiOverallMatch && (
                                <span
                                  data-testid="candidate-original-match"
                                  className="badge bg-[var(--color-paper-2)] text-[var(--color-ink-2)]"
                                  title={t('originalAiMatchHint')}
                                >
                                  {t('originalAiMatch')}: {t('matchScore', { score: assessment.aiOverallMatch })}
                                </span>
                              )}
                              {assessment && (
                                <span
                                  data-testid="candidate-screening-status"
                                  className={`badge ${screeningBadgeClass(candidate.screeningCallStatus)}`}
                                >
                                  <Phone size={13} />
                                  {screeningLabel(candidate.screeningCallStatus)}
                                </span>
                              )}
                              {candidate.redactionStats.count > 0 && (
                                <span
                                  data-testid="candidate-redaction"
                                  className="badge bg-[var(--color-accent-wash)] text-[var(--color-accent-deep)] tabular-nums"
                                  title={candidate.redactionStats.categories.join(', ')}
                                >
                                  <ShieldCheck size={13} />
                                  {t('cvRedactionBadge', { count: candidate.redactionStats.count })}
                                  {candidate.redactionStats.categories.length > 0
                                    ? ` · ${candidate.redactionStats.categories.join(', ')}`
                                    : ''}
                                </span>
                              )}
                              {candidate.overridesCount > 0 && (
                                <span
                                  data-testid="candidate-overrides-count"
                                  className="badge bg-[var(--color-warning-wash)] text-[var(--color-warning)] tabular-nums"
                                  title={t('overridesCountHint')}
                                >
                                  {t('overridesCount', { count: candidate.overridesCount })}
                                </span>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs text-[var(--color-muted)]">
                                {t('evidenceSummary', {
                                  demonstrated: counts.demonstrated,
                                  claimed: counts.claimed,
                                  notFound: counts.notFound,
                                })}
                              </span>
                              <button
                                type="button"
                                data-testid="candidate-evidence-toggle"
                                onClick={() => toggleEvidence(candidate.id)}
                                className="inline-flex min-h-11 items-center gap-1.5 text-xs font-medium text-[var(--color-accent)] transition-[color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--color-accent-deep)]"
                              >
                                {isEvidenceOpen ? <EyeOff size={14} /> : <Eye size={14} />}
                                {isEvidenceOpen ? t('evidenceHide') : t('evidenceToggle')}
                                {isEvidenceOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                              </button>
                            </div>

                        {candidate.blindText && (
                          <div className="mt-2">
                            <button
                              type="button"
                              data-testid="candidate-preview-toggle"
                              onClick={() => toggleExpanded(candidate.id)}
                              className="inline-flex min-h-11 items-center gap-1.5 text-xs font-medium text-[var(--color-accent)] transition-[color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--color-accent-deep)]"
                            >
                              {isExpanded ? <EyeOff size={14} /> : <Eye size={14} />}
                              {t('cvPreviewToggle')}
                              {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                            </button>
                            {isExpanded && (
                              <pre
                                data-testid="candidate-preview"
                                className="sleek-scrollbar mt-2 max-h-64 overflow-auto whitespace-pre-wrap rounded-[var(--radius-input)] bg-[var(--color-paper-2)] p-3 text-xs leading-relaxed text-[var(--color-ink-2)]"
                              >
                                {candidate.blindText}
                              </pre>
                            )}
                          </div>
                        )}

                        {assessment && candidate.decisionCard && (
                          <div
                            data-testid="candidate-decision-card"
                            className="mt-3 rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3"
                          >
                            <h4 className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-ink)]">
                              <Award size={14} className="text-[var(--color-accent)]" />
                              {t('decisionCardTitle')}
                            </h4>
                            <div className="mt-2.5">
                              <DecisionCardSummary card={candidate.decisionCard} />
                            </div>
                          </div>
                        )}

                        {assessment && isEvidenceOpen && (
                          <div
                            data-testid="candidate-evidence"
                            className="mt-3 space-y-3 rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3"
                          >
                            <div>
                              <h4 className="text-xs font-semibold text-[var(--color-ink)]">{t('fairnessRationale')}</h4>
                              <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-2)]">{assessment.fairnessRationale}</p>
                            </div>
                            <div>
                              <h4 className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-ink)]">
                                <ThumbsUp size={13} />
                                {t('strengthsLabel')}
                              </h4>
                              {assessment.strengths.length > 0 ? (
                                <ul className="mt-1 list-inside list-disc space-y-0.5 text-xs text-[var(--color-ink-2)]">
                                  {assessment.strengths.map((strength, index) => (
                                    <li key={`${strength}-${index}`}>{strength}</li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="mt-1 text-xs text-[var(--color-muted)]">{t('noStrengths')}</p>
                              )}
                            </div>
                            <div>
                              <h4 className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-ink)]">
                                <MessageSquare size={13} />
                                {t('claimedItemsLabel')}
                              </h4>
                              <p className="text-[11px] text-[var(--color-muted)]">{t('claimedItemsHint')}</p>
                              {assessment.claimedItems.length > 0 ? (
                                <ul className="mt-1 list-inside list-disc space-y-0.5 text-xs text-[var(--color-warning)]">
                                  {assessment.claimedItems.map((item, index) => (
                                    <li key={`${item}-${index}`}>{item}</li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="mt-1 text-xs text-[var(--color-muted)]">{t('noClaimedItems')}</p>
                              )}
                            </div>
                            <div>
                              <h4 className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-ink)]">
                                <ListChecks size={13} />
                                {t('criterionBreakdown')}
                              </h4>
                              <div className="mt-1.5 space-y-2">
                                {assessment.criterionResults.map((result) => (
                                  <div
                                    key={result.criterionId}
                                    data-testid="criterion-result"
                                    className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-2.5"
                                  >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <span className="text-xs font-medium text-[var(--color-ink)]">
                                        {t('criterionLabel')}: {result.criterionName}
                                        {result.requirementType === 'must_have'
                                          ? ` · ${t('mustHave')}`
                                          : ` · ${t('niceToHave')}`}
                                      </span>
                                      {evidenceBadge(result.effectiveEvidenceLevel)}
                                    </div>
                                    {result.verbatimQuote && (
                                      <blockquote
                                        data-testid="criterion-quote"
                                        className="mt-1.5 flex items-start gap-1.5 rounded-[var(--radius-input)] bg-[var(--color-paper-2)] px-2.5 py-1.5 text-xs italic text-[var(--color-ink-2)]"
                                      >
                                        <Quote size={12} className="mt-0.5 shrink-0" />
                                        <span>{result.verbatimQuote}</span>
                                      </blockquote>
                                    )}
                                    <p className="mt-1 text-xs text-[var(--color-muted)]">{result.rationale}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                          </div>
                        )}
                      </div>
                    )
                  })
                )}
              </div>
            </section>
            )}

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => setCurrentStep((s) => Math.max(1, s - 1))}
                disabled={currentStep === 1}
                className="btn-secondary"
              >
                <ArrowLeft size={16} className="rtl:-scale-x-100" />
                {t('prevStep')}
              </button>
              <span className="text-xs text-[var(--color-muted)]">{t('stepProgress', { current: currentStep, total: 4 })}</span>
              <button
                type="button"
                onClick={() => setCurrentStep((s) => Math.min(4, s + 1))}
                disabled={currentStep === 4}
                className="btn-primary"
              >
                {t('nextStep')}
                <ArrowRight size={16} className="rtl:-scale-x-100" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  )
}