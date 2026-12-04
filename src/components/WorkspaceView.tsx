'use client'

import { useState, type FormEvent } from 'react'
import { Briefcase, Loader2, Plus, Trash2 } from 'lucide-react'
import AppShell from './AppShell'
import EmptyState from './EmptyState'
import { useTranslate, useLocale, useLocaleRouter } from '@/context/I18nContext'
import { Link } from '@/shared/i18n'

interface JobRow {
  id: string
  title: string
  status: string
  createdAt: string
}

export default function WorkspaceView({ email, jobs }: { email: string | null; jobs: JobRow[] }) {
  const t = useTranslate()
  const router = useLocaleRouter()
  const { locale } = useLocale()
  const [title, setTitle] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState(false)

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

  return (
    <AppShell email={email}>
      <div className="workspace-page">
        <div className="mx-auto w-full max-w-4xl">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="workspace-heading">{t('workspaceTitle')}</h1>
              <p className="workspace-description">{t('workspaceSubtitle')}</p>
            </div>
            <span className="badge bg-primary-50 text-primary-700">{t('jobsCount', { count: jobs.length })}</span>
          </div>

          <form onSubmit={onCreate} className="card mt-6 flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t('jobTitlePlaceholder')}
              aria-label={t('jobTitleLabel')}
              className="input-field flex-1"
              disabled={busy}
            />
            <button type="submit" disabled={busy || !title.trim()} className="btn-primary">
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
              {busy ? t('creating') : t('createJob')}
            </button>
          </form>
          {error && <p role="alert" className="mt-2 text-sm text-red-600">{t('jobCreateError')}</p>}

          <div className="mt-6">
            {jobs.length === 0 ? (
              <EmptyState icon={Briefcase} title={t('emptyJobsTitle')} description={t('emptyJobsDesc')} />
            ) : (
              <ul className="space-y-3">
                {jobs.map((job) => (
                  <li
                    key={job.id}
                    className="card group relative flex items-center gap-2 p-2 transition hover:border-primary-300 hover:shadow-lift"
                  >
                    <Link
                      href={`/workspace/jobs/${job.id}`}
                      className="flex min-w-0 flex-1 items-center justify-between gap-3 p-2"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary-200 bg-primary-50 text-primary-600">
                          <Briefcase size={18} />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-ink-900">{job.title}</p>
                          <p className="mt-0.5 text-xs text-ink-500">{new Date(job.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <span
                        className={`badge ${
                          job.status === 'matrix_approved' ? 'bg-green-50 text-green-700' : 'bg-ink-100 text-ink-600'
                        }`}
                      >
                        {job.status === 'matrix_approved' ? t('jobStatusMatrixApproved') : t('jobStatusDraft')}
                      </span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => onDelete(job.id)}
                      disabled={deletingId === job.id}
                      aria-label={t('deleteJob')}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    >
                      {deletingId === job.id ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Trash2 size={16} />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {deleteError && (
              <p role="alert" className="mt-2 text-sm text-red-600">
                {t('jobDeleteError')}
              </p>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  )
}