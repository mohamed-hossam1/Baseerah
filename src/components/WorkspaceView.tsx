'use client'

import { useMemo, useState, type FormEvent } from 'react'
import {
  ArrowRight,
  Briefcase,
  Check,
  Columns3,
  ExternalLink,
  FileText,
  Loader2,
  Plus,
  Search,
  Trash2,
  Trophy,
  UserCheck,
} from 'lucide-react'
import AppShell from './AppShell'
import EmptyState from './EmptyState'
import { useTranslate, useLocale, useLocaleRouter } from '@/context/I18nContext'
import { Link } from '@/shared/i18n'
import type { WorkspaceJobSummary, WorkspaceStats } from '@/lib/workspace'

type FilterTab = 'all' | 'matrix_approved' | 'draft' | 'shortlist_ready'

export default function WorkspaceView({
  email,
  jobs,
  stats,
}: {
  email: string | null
  jobs: WorkspaceJobSummary[]
  stats: WorkspaceStats
}) {
  const t = useTranslate()
  const router = useLocaleRouter()
  const { locale } = useLocale()
  const [title, setTitle] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState<FilterTab>('all')

  const onCreate = async (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setBusy(true)
    setError(false)
    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), uiLanguage: locale }),
      })
      if (!res.ok) throw new Error('create failed')
      const data = (await res.json()) as { job?: { id: string } }
      setTitle('')
      if (data.job?.id) {
        router.push(`/workspace/jobs/${data.job.id}`)
      } else {
        router.refresh()
      }
    } catch {
      setError(true)
    } finally {
      setBusy(false)
    }
  }

  const onDelete = async (id: string) => {
    setDeletingId(id)
    setDeleteError(false)
    try {
      const res = await fetch(`/api/jobs/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('delete failed')
      router.refresh()
    } catch {
      setDeleteError(true)
    } finally {
      setDeletingId(null)
    }
  }

  const counts = useMemo(
    () => ({
      all: jobs.length,
      matrix_approved: jobs.filter((j) => j.status === 'matrix_approved').length,
      draft: jobs.filter((j) => j.status !== 'matrix_approved').length,
      shortlist_ready: jobs.filter((j) => j.shortlistedCount > 0).length,
    }),
    [jobs],
  )

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return jobs.filter((job) => {
      if (q && !job.title.toLowerCase().includes(q)) return false
      if (activeTab === 'matrix_approved') return job.status === 'matrix_approved'
      if (activeTab === 'draft') return job.status !== 'matrix_approved'
      if (activeTab === 'shortlist_ready') return job.shortlistedCount > 0
      return true
    })
  }, [jobs, searchQuery, activeTab])

  const managerStatusLabel = (status: WorkspaceJobSummary['managerFormStatus']): string => {
    if (status === 'completed') return t('managerIntakeStatusCompleted')
    if (status === 'skipped_with_assumptions') return t('managerIntakeStatusSkipped')
    if (status === 'pending') return t('managerIntakeStatusPending')
    return t('workspaceManagerStatusNone')
  }

  const managerStatusClass = (status: WorkspaceJobSummary['managerFormStatus']): string => {
    if (status === 'completed') return 'bg-[var(--color-success-wash)] text-[var(--color-success)]'
    if (status === 'skipped_with_assumptions') return 'bg-[var(--color-paper-2)] text-[var(--color-ink-2)]'
    if (status === 'pending') return 'bg-[var(--color-warning-wash)] text-[var(--color-warning)]'
    return 'bg-[var(--color-paper-2)] text-[var(--color-muted)]'
  }

  const filterTabs: { id: FilterTab; label: string }[] = [
    { id: 'all', label: t('workspaceFilterAll') },
    { id: 'matrix_approved', label: t('jobStatusMatrixApproved') },
    { id: 'draft', label: t('jobStatusDraft') },
    { id: 'shortlist_ready', label: t('workspaceFilterShortlistReady') },
  ]

  return (
    <AppShell email={email}>
      <div className="workspace-page">
        <div className="mx-auto w-full max-w-6xl space-y-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <h1 className="workspace-heading">{t('workspaceTitle')}</h1>
              <p className="workspace-description">{t('workspaceSubtitle')}</p>
            </div>
            <span className="badge w-fit shrink-0 bg-[var(--color-accent-wash)] text-[var(--color-accent-deep)] tabular-nums">
              {t('jobsCount', { count: jobs.length })}
            </span>
          </div>

          <form onSubmit={onCreate} className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t('jobTitlePlaceholder')}
              aria-label={t('jobTitleLabel')}
              className="input-field flex-1"
              disabled={busy}
            />
            <button type="submit" disabled={busy || !title.trim()} className="btn-primary shrink-0">
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
              {busy ? t('creating') : t('createJob')}
            </button>
          </form>
          {error && (
            <p role="alert" className="text-sm text-[var(--color-error)]">
              {t('jobCreateError')}
            </p>
          )}

          <section
            aria-label={t('workspaceStatsLabel')}
            className="panel-cut grid grid-cols-1 overflow-hidden border border-[var(--color-rule)] bg-[var(--color-paper)] sm:grid-cols-2 lg:grid-cols-4"
          >
            <div className="border-b border-[var(--color-rule)] p-4 sm:border-e lg:border-b-0">
              <p className="text-xs font-medium text-[var(--color-muted)]">{t('workspaceStatActiveJobs')}</p>
              <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--color-ink)] tabular-nums">
                {stats.totalJobs}
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-muted)] tabular-nums">
                {t('workspaceStatApprovedJobs', { count: stats.approvedJobs })}
              </p>
            </div>

            <div className="border-b border-[var(--color-rule)] p-4 lg:border-b-0 lg:border-e">
              <p className="text-xs font-medium text-[var(--color-muted)]">{t('workspaceStatCvsScreened')}</p>
              <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--color-ink)] tabular-nums">
                {stats.evaluatedCandidates}
                <span className="text-sm font-normal text-[var(--color-muted)]"> / {stats.totalCandidates}</span>
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-muted)]">{t('workspaceStatCvsHint')}</p>
            </div>

            <div className="border-b border-[var(--color-rule)] p-4 sm:border-b-0 sm:border-e lg:border-e">
              <p className="text-xs font-medium text-[var(--color-muted)]">{t('workspaceStatPendingIntakes')}</p>
              <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--color-ink)] tabular-nums">
                {stats.pendingManagerForms}
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-muted)]">{t('workspaceStatPendingIntakesHint')}</p>
            </div>

            <div className="p-4">
              <p className="text-xs font-medium text-[var(--color-muted)]">{t('workspaceStatShortlisted')}</p>
              <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--color-ink)] tabular-nums">
                {stats.totalShortlisted}
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-muted)]">{t('workspaceStatShortlistedHint')}</p>
            </div>
          </section>

          {jobs.length === 0 ? (
            <EmptyState icon={Briefcase} title={t('emptyJobsTitle')} description={t('emptyJobsDesc')} />
          ) : (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-xs">
                  <Search
                    size={15}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)]"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('workspaceSearchPlaceholder')}
                    aria-label={t('workspaceSearchPlaceholder')}
                    className="input-field min-h-11 w-full ps-9 text-xs"
                  />
                </div>

                <div
                  role="tablist"
                  aria-label={t('workspaceFilterLabel')}
                  className="flex w-full flex-wrap items-center gap-1.5 sm:w-auto sm:justify-end"
                >
                  {filterTabs.map((tab) => {
                    const isActive = activeTab === tab.id
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveTab(tab.id)}
                        className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-[var(--radius-input)] border px-2.5 text-xs font-medium outline-none transition-[background-color,color,border-color] duration-[var(--dur-micro)] ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)] ${
                          isActive
                            ? 'border-[var(--color-accent-edge)] bg-[var(--color-accent)] text-[var(--color-accent-ink)] shadow-[var(--shadow-key-accent)]'
                            : 'border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-ink-2)] hover:border-[var(--color-rule-2)] hover:bg-[var(--color-paper-3)]'
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span
                          className={`rounded-[var(--radius-input)] px-1.5 py-0.5 text-[10px] tabular-nums ${
                            isActive ? 'bg-[var(--color-accent-deep)] text-[var(--color-accent-ink)]' : 'bg-[var(--color-paper)] text-[var(--color-muted)]'
                          }`}
                        >
                          {counts[tab.id]}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {filteredJobs.length === 0 ? (
                <div className="card flex min-h-48 flex-col items-center justify-center gap-2 p-6 text-center">
                  <Search size={24} strokeWidth={1.7} className="text-[var(--color-muted)]" />
                  <p className="text-sm font-medium text-[var(--color-ink)]">{t('workspaceNoMatches')}</p>
                </div>
              ) : (
                <ul className="space-y-3.5">
                  {filteredJobs.map((job) => {
                    const isApproved = job.status === 'matrix_approved'
                    const languageLabel = job.uiLanguage === 'ar' ? 'العربية' : 'English'
                    const isDeleting = deletingId === job.id
                    const pipelineStages = [
                      { n: 1, label: t('workspaceStageIntake'), done: job.criteriaCount > 0 },
                      { n: 2, label: t('workspaceStageMatrix'), done: isApproved },
                      { n: 3, label: t('workspaceStageCvs'), done: job.evaluatedCandidates > 0 },
                      { n: 4, label: t('workspaceStageShortlist'), done: job.shortlistedCount > 0 },
                    ]

                    return (
                      <li
                        key={job.id}
                        className="group overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] shadow-[var(--shadow-card)] transition-[border-color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:border-[var(--color-accent)]"
                      >
                        <div className="p-4 sm:p-5">
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <Link
                                  href={`/workspace/jobs/${job.id}`}
                                  className="inline-flex min-h-11 items-center text-base font-semibold tracking-tight text-[var(--color-ink)] transition-[color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--color-accent)] rtl:tracking-normal"
                                >
                                  {job.title}
                                </Link>
                                <span className="text-xs text-[var(--color-muted)] tabular-nums">
                                  {new Date(job.createdAt).toLocaleDateString(locale)}
                                </span>
                              </div>
                              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                <span className="badge bg-[var(--color-paper-2)] text-[var(--color-ink-2)]">
                                  {languageLabel}
                                </span>
                                <span
                                  className={`badge ${
                                    isApproved
                                      ? 'bg-[var(--color-success-wash)] text-[var(--color-success)]'
                                      : 'bg-[var(--color-warning-wash)] text-[var(--color-warning)]'
                                  }`}
                                >
                                  {isApproved ? t('jobStatusMatrixApproved') : t('jobStatusDraft')}
                                </span>
                                <span className={`badge ${managerStatusClass(job.managerFormStatus)}`}>
                                  {managerStatusLabel(job.managerFormStatus)}
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => onDelete(job.id)}
                              disabled={isDeleting}
                              aria-label={t('deleteJob')}
                              title={t('deleteJob')}
                              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 self-start rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] px-3 text-xs font-medium text-[var(--color-muted)] outline-none transition-[background-color,color,border-color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:border-[var(--color-error)] hover:bg-[var(--color-error-wash)] hover:text-[var(--color-error)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {isDeleting ? (
                                <Loader2 size={15} className="animate-spin" />
                              ) : (
                                <Trash2 size={15} strokeWidth={1.8} />
                              )}
                              <span className="sm:inline">{t('deleteJob')}</span>
                            </button>
                          </div>

                          <div className="mt-3.5 grid grid-cols-2 gap-1.5 rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-1 sm:grid-cols-4">
                            {pipelineStages.map((stage, idx) => (
                              <div
                                key={stage.n}
                                className={`flex min-h-10 items-center justify-start gap-1.5 rounded-[var(--radius-input)] px-2.5 py-1.5 text-xs font-medium ${
                                  stage.done
                                    ? 'bg-[var(--color-success-wash)] text-[var(--color-success)]'
                                    : 'bg-[var(--color-paper)] text-[var(--color-muted)]'
                                }`}
                              >
                                <span
                                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold tabular-nums ${
                                    stage.done
                                      ? 'bg-[var(--color-success)] text-[var(--color-paper)]'
                                      : 'bg-[var(--color-paper-3)] text-[var(--color-muted)]'
                                  }`}
                                >
                                  {stage.done ? <Check size={11} strokeWidth={2.5} /> : stage.n}
                                </span>
                                <span className="truncate">{stage.label}</span>
                                {idx < pipelineStages.length - 1 && (
                                  <ArrowRight
                                    size={12}
                                    aria-hidden="true"
                                    className="ms-auto hidden shrink-0 text-[var(--color-rule-2)] rtl:rotate-180 sm:block"
                                  />
                                )}
                              </div>
                            ))}
                          </div>

                          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--color-ink-2)]">
                            <span className="inline-flex items-center gap-1.5">
                              <ListChecksIcon />
                              <span className="tabular-nums">{t('criteriaCount', { count: job.criteriaCount })}</span>
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <FileText size={14} strokeWidth={1.8} className="text-[var(--color-muted)]" />
                              <span className="tabular-nums">
                                {t('workspaceCounterCvs', {
                                  evaluated: job.evaluatedCandidates,
                                  total: job.totalCandidates,
                                })}
                              </span>
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <UserCheck size={14} strokeWidth={1.8} className="text-[var(--color-muted)]" />
                              <span className="tabular-nums">
                                {t('shortlistedCount', { count: job.shortlistedCount })}
                              </span>
                            </span>
                            {job.topMatchScore !== null && (
                              <span className="inline-flex items-center gap-1.5">
                                <Trophy size={14} strokeWidth={1.8} className="text-[var(--color-accent)]" />
                                <span className="tabular-nums">
                                  {t('workspaceTopMatch', {
                                    score: Math.round(job.topMatchScore),
                                  })}
                                </span>
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-col gap-2 border-t border-[var(--color-rule)] bg-[var(--color-paper-2)] px-4 py-2.5 sm:flex-row sm:items-center sm:justify-end">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              href={`/workspace/jobs/${job.id}`}
                              className="btn-secondary min-h-11 px-3 py-1 text-xs"
                            >
                              {t('openWorkspace')}
                              <ArrowRight size={14} className="rtl:rotate-180" />
                            </Link>
                            {job.evaluatedCandidates >= 2 && (
                              <Link
                                href={`/workspace/jobs/${job.id}/compare`}
                                className="btn-secondary min-h-11 px-3 py-1 text-xs"
                              >
                                <Columns3 size={14} />
                                {t('compareOpen')}
                              </Link>
                            )}
                            {job.shortlistToken && job.shortlistedCount > 0 && (
                              <a
                                href={`/s/${job.shortlistToken}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-secondary min-h-11 px-3 py-1 text-xs"
                              >
                                <ExternalLink size={14} className="rtl:-scale-x-100" />
                                {t('openPublicShortlist')}
                              </a>
                            )}
                          </div>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          )}

          {deleteError && (
            <p role="alert" className="text-sm text-[var(--color-error)]">
              {t('jobDeleteError')}
            </p>
          )}
        </div>
      </div>
    </AppShell>
  )
}

function ListChecksIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="text-[var(--color-muted)]"
    >
      <path d="m3 17 2 2 4-4" />
      <path d="m3 7 2 2 4-4" />
      <path d="M13 6h8" />
      <path d="M13 12h8" />
      <path d="M13 18h8" />
    </svg>
  )
}