'use client'

import { useState, type FormEvent } from 'react'
import { AlertTriangle, Check, Loader2, RotateCcw, Send, Sparkles } from 'lucide-react'
import Brand from './Brand'
import { useTranslate } from '@/context/I18nContext'

interface ManagerQuestion {
  id: string
  question: string
  hint?: string
  suggestedAnswer?: string
}

interface ManagerAnswer {
  questionId: string
  answer: string
}

interface ManagerIntakeFormView {
  token: string
  status: 'pending' | 'completed' | 'skipped_with_assumptions'
  jobTitle: string
  uiLanguage: string
  questions: ManagerQuestion[]
  answers: ManagerAnswer[]
  submittedAt: string | null
}

export default function ManagerIntakeView({ form }: { form: ManagerIntakeFormView | null }) {
  const t = useTranslate()
  const [answers, setAnswers] = useState<Record<string, string>>(() =>
    Object.fromEntries((form?.questions ?? []).map((question) => [question.id, question.suggestedAnswer?.trim() ?? ''])),
  )
  const [edited, setEdited] = useState<Record<string, boolean>>({})
  const [errors, setErrors] = useState<Record<string, boolean>>({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [completed, setCompleted] = useState(form?.status === 'completed')

  if (!form) {
    return (
      <div className="flex min-h-[100dvh] flex-col bg-lavender-canvas">
        <header className="bg-cosmic-card px-5 py-4">
          <Brand light />
        </header>
        <main className="flex flex-1 items-center justify-center p-5">
          <section data-testid="invalid-token" className="card w-full max-w-md p-6 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <AlertTriangle size={26} />
            </span>
            <h1 className="mt-4 text-xl font-semibold text-ink-900">{t('managerIntakeMobileInvalidTitle')}</h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">{t('managerIntakeMobileInvalidDesc')}</p>
          </section>
        </main>
      </div>
    )
  }

  if (completed) {
    return (
      <div className="flex min-h-[100dvh] flex-col bg-lavender-canvas">
        <header className="bg-cosmic-card px-5 py-4">
          <Brand light />
        </header>
        <main className="flex flex-1 items-center justify-center p-5">
          <section data-testid="manager-completed" className="card w-full max-w-md p-6 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-green-600">
              <Check size={28} />
            </span>
            <h1 className="mt-4 text-xl font-semibold text-ink-900">{t('managerIntakeMobileCompletedTitle')}</h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">{t('managerIntakeMobileCompletedDesc')}</p>
          </section>
        </main>
      </div>
    )
  }

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setServerError(null)
    const nextErrors: Record<string, boolean> = {}
    for (const question of form.questions) {
      if (!(answers[question.id] ?? '').trim()) nextErrors[question.id] = true
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const res = await fetch(`/api/manager-intake/${form.token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          answers: form.questions.map((question) => ({
            questionId: question.id,
            answer: (answers[question.id] ?? '').trim(),
          })),
        }),
      })
      if (!res.ok) throw new Error('submit failed')
      setCompleted(true)
    } catch {
      setServerError(t('errorGeneric'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-[100dvh] flex-col bg-lavender-canvas">
      <header className="bg-cosmic-card px-5 py-4">
        <Brand light />
      </header>

      <main className="mx-auto w-full max-w-xl flex-1 p-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:p-6">
        <section className="card p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[.14em] text-primary-600">{t('managerIntakeTitle')}</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink-900">{form.jobTitle}</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-600">{t('managerIntakeMobileSubtitle')}</p>

          <form onSubmit={onSubmit} className="mt-5 space-y-5">
            {form.questions.map((question, index) => (
              <div key={question.id}>
                <label htmlFor={`manager-${question.id}`} className="block text-sm font-semibold text-ink-800">
                  {t('managerIntakeMobileQuestion', { number: index + 1 })}. {question.question}
                </label>
                {question.hint && <p className="mt-1 text-xs text-ink-500">{question.hint}</p>}
                {question.suggestedAnswer && (
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-2 py-0.5 text-[11px] font-medium text-primary-700">
                      <Sparkles size={11} />
                      {t('managerIntakeMobileSuggestedBadge')}
                    </span>
                    {edited[question.id] && (
                      <button
                        type="button"
                        data-testid="manager-answer-restore"
                        onClick={() => {
                          setAnswers((prev) => ({ ...prev, [question.id]: question.suggestedAnswer ?? '' }))
                          setEdited((prev) => ({ ...prev, [question.id]: false }))
                          setErrors((prev) => ({ ...prev, [question.id]: false }))
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-primary-600 hover:text-primary-700"
                      >
                        <RotateCcw size={11} />
                        {t('managerIntakeMobileSuggestedRestore')}
                      </button>
                    )}
                  </div>
                )}
                <textarea
                  id={`manager-${question.id}`}
                  data-testid="manager-answer"
                  value={answers[question.id] ?? ''}
                  onChange={(event) => {
                    setAnswers((prev) => ({ ...prev, [question.id]: event.target.value }))
                    setEdited((prev) => ({ ...prev, [question.id]: true }))
                    setErrors((prev) => ({ ...prev, [question.id]: false }))
                  }}
                  placeholder={t('managerIntakeMobilePlaceholder')}
                  aria-label={question.question}
                  aria-invalid={Boolean(errors[question.id])}
                  className={`input-field mt-2 min-h-24 resize-y ${errors[question.id] ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20' : ''}`}
                  disabled={submitting}
                />
                {errors[question.id] && (
                  <p data-testid="manager-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                    {t('managerIntakeMobileRequired')}
                  </p>
                )}
              </div>
            ))}

            {serverError && (
              <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
                {serverError}
              </p>
            )}

            <button type="submit" data-testid="manager-submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? <Loader2 size={17} className="animate-spin" /> : <Send size={17} />}
              {submitting ? t('managerIntakeMobileSubmitting') : t('managerIntakeMobileSubmit')}
            </button>
          </form>
        </section>
      </main>
    </div>
  )
}