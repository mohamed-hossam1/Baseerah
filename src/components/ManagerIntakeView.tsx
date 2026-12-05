'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AlertTriangle, ArrowRight, Check, ChevronDown, Loader2, MessageSquare, Send, Sparkles } from 'lucide-react'
import Brand from './Brand'
import LanguageSwitcher from './LanguageSwitcher'
import { useTranslate } from '@/context/I18nContext'

interface ManagerChatMessage {
  role: 'user' | 'assistant'
  content: string
}

interface ManagerIntakeFormView {
  token: string
  status: 'pending' | 'completed' | 'skipped_with_assumptions'
  jobTitle: string
  uiLanguage: string
  messages: ManagerChatMessage[]
  contextSufficient: boolean
  submittedAt: string | null
}

export default function ManagerIntakeView({ form }: { form: ManagerIntakeFormView | null }) {
  const t = useTranslate()
  const [messages, setMessages] = useState<ManagerChatMessage[]>(form?.messages ?? [])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [finishing, setFinishing] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [completed, setCompleted] = useState(form?.status === 'completed')
  const historyRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const node = historyRef.current
    if (node) node.scrollTop = node.scrollHeight
  }, [messages, sending])

  if (!form) {
    return (
      <div className="flex min-h-[100dvh] flex-col bg-[var(--color-paper-2)]">
        <header className="flex items-center justify-between gap-3 border-b border-[var(--color-graphite-2)] bg-[var(--color-graphite)] px-4 py-3.5 text-[var(--color-graphite-ink)] sm:px-6">
          <Brand light />
          <LanguageSwitcher variant="dark" />
        </header>
        <main className="flex flex-1 items-center justify-center p-5">
          <section data-testid="invalid-token" className="card w-full max-w-md p-6 text-center">
            <div className="flex items-center justify-center gap-2.5">
              <AlertTriangle size={20} className="shrink-0 text-[var(--color-warning)]" />
              <h1 className="max-w-none text-center text-xl font-semibold text-[var(--color-ink)]">
                {t('managerIntakeMobileInvalidTitle')}
              </h1>
            </div>
            <p className="mx-auto mt-2 max-w-none text-center text-sm leading-relaxed text-[var(--color-ink-2)]">
              {t('managerIntakeMobileInvalidDesc')}
            </p>
          </section>
        </main>
      </div>
    )
  }

  if (completed) {
    const userMessages = messages.filter((m) => m.role === 'user' && m.content.trim().length > 0)
    const nextSteps = [
      t('managerNextStep1'),
      t('managerNextStep2'),
      t('managerNextStep3'),
    ]

    return (
      <div className="flex min-h-[100dvh] flex-col bg-[var(--color-paper-2)]">
        <header className="flex items-center justify-between gap-3 border-b border-[var(--color-graphite-2)] bg-[var(--color-graphite)] px-4 py-3.5 text-[var(--color-graphite-ink)] sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Brand light />
            <span className="hidden h-5 w-px shrink-0 bg-[var(--color-graphite-2)] sm:block" />
            <span className="badge hidden max-w-xs truncate border border-[var(--color-graphite-2)] bg-[var(--color-graphite-2)] text-[var(--color-graphite-ink)] sm:inline-flex">
              {form.jobTitle}
            </span>
          </div>
          <LanguageSwitcher variant="dark" />
        </header>

        <main className="flex flex-1 items-center justify-center p-4 sm:p-6">
          <section data-testid="manager-completed" className="card w-full max-w-xl p-6 text-center sm:p-8">
            <span className="badge mx-auto w-fit bg-[var(--color-accent-wash)] text-[var(--color-accent-deep)]">
              {form.jobTitle}
            </span>
            <div className="mt-4 flex items-center justify-center gap-2.5">
              <Check size={18} strokeWidth={2.5} className="shrink-0 text-[var(--color-success)]" />
              <h1 className="max-w-none text-center text-xl font-semibold text-[var(--color-ink)]">
                {t('managerIntakeMobileCompletedTitle')}
              </h1>
            </div>
            <p className="mx-auto mt-2 max-w-none text-center text-sm leading-relaxed text-[var(--color-ink-2)]">
              {t('managerIntakeMobileCompletedDesc')}
            </p>

            <div className="mt-6 border-t border-[var(--color-rule)] pt-4 text-start">
              <p className="text-xs font-semibold text-[var(--color-ink)]">
                {t('managerWhatHappensNext')}
              </p>
              <ol className="mt-2 divide-y divide-[var(--color-rule)]">
                {nextSteps.map((stepText, index) => (
                  <li key={index} className="flex items-center gap-2.5 py-3 text-xs text-[var(--color-ink-2)]">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent-wash)] text-[11px] font-bold text-[var(--color-accent-deep)] tabular-nums">
                      {index + 1}
                    </span>
                    <span className="flex-1 leading-relaxed">{stepText}</span>
                    {index < nextSteps.length - 1 && (
                      <ArrowRight
                        size={14}
                        aria-hidden="true"
                        className="shrink-0 text-[var(--color-rule-2)] rtl:rotate-180"
                      />
                    )}
                  </li>
                ))}
              </ol>
            </div>

            {userMessages.length > 0 && (
              <details className="group mt-3 border-t border-[var(--color-rule)] pt-2 text-start">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 py-2 text-xs font-semibold text-[var(--color-ink-2)] outline-none transition-[color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--color-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]">
                  <span>{t('managerSubmittedAnswersTitle')}</span>
                  <ChevronDown
                    size={15}
                    className="shrink-0 text-[var(--color-muted)] transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)] group-open:rotate-180"
                  />
                </summary>
                <div className="sleek-scrollbar max-h-60 divide-y divide-[var(--color-rule)] overflow-y-auto pt-1">
                  {userMessages.map((m, idx) => (
                    <div
                      key={idx}
                      className="py-2.5 text-xs leading-relaxed text-[var(--color-ink-2)]"
                    >
                      {m.content}
                    </div>
                  ))}
                </div>
              </details>
            )}
          </section>
        </main>
      </div>
    )
  }

  const onFinish = async () => {
    if (finishing || sending) return
    setFinishing(true)
    setServerError(null)
    try {
      const res = await fetch(`/api/manager-intake/${form.token}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ finish: true }),
      })
      if (!res.ok) throw new Error('finish failed')
      const data = (await res.json()) as { ok: boolean; form: ManagerIntakeFormView; completed: boolean }
      setMessages(data.form.messages ?? [])
      if (data.completed) setCompleted(true)
    } catch {
      setServerError(t('errorGeneric'))
    } finally {
      setFinishing(false)
    }
  }

  const onSend = async (event: FormEvent) => {
    event.preventDefault()
    const message = input.trim()
    if (!message || sending) return
    setSending(true)
    setServerError(null)
    setInput('')
    setMessages((prev) => [...prev, { role: 'user', content: message }])
    try {
      const res = await fetch(`/api/manager-intake/${form.token}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      })
      if (!res.ok) throw new Error('send failed')
      const data = (await res.json()) as { ok: boolean; form: ManagerIntakeFormView; completed: boolean }
      setMessages(data.form.messages ?? [])
      if (data.completed) setCompleted(true)
    } catch {
      setServerError(t('errorGeneric'))
      setInput(message)
      setMessages((prev) => prev.slice(0, -1))
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[var(--color-paper-2)]">
      <header className="flex items-center justify-between gap-3 border-b border-[var(--color-graphite-2)] bg-[var(--color-graphite)] px-4 py-3.5 text-[var(--color-graphite-ink)] sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Brand light />
          <span className="hidden h-5 w-px shrink-0 bg-[var(--color-graphite-2)] sm:block" />
          <span className="badge hidden max-w-xs truncate border border-[var(--color-graphite-2)] bg-[var(--color-graphite-2)] text-[var(--color-graphite-ink)] sm:inline-flex">
            {form.jobTitle}
          </span>
        </div>
        <LanguageSwitcher variant="dark" />
      </header>

      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col p-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:p-6">
        <section className="card flex flex-1 flex-col p-5 sm:p-6">
          <p className="text-xs font-medium text-[var(--color-muted)]">{t('managerIntakeTitle')}</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--color-ink)]">{form.jobTitle}</h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-2)]">{t('managerIntakeMobileSubtitle')}</p>

          <div
            ref={historyRef}
            data-testid="manager-chat-history"
            className="sleek-scrollbar mt-4 max-h-[50vh] min-h-40 flex-1 space-y-2 overflow-y-auto rounded-[var(--radius-input)] bg-[var(--color-paper-2)] p-3"
          >
            {messages.length === 0 ? (
              <p className="flex h-full min-h-32 flex-col items-center justify-center gap-2 text-center text-xs text-[var(--color-muted)]">
                <MessageSquare size={20} />
                {t('managerChatEmpty')}
              </p>
            ) : (
              messages.map((m, index) => (
                <div
                  key={index}
                  data-testid="manager-chat-message"
                  data-role={m.role}
                  className={`max-w-[85%] whitespace-pre-wrap rounded-[var(--radius-input)] px-3 py-2 text-sm ${
                    m.role === 'user'
                      ? 'ms-auto bg-[var(--color-accent)] text-[var(--color-accent-ink)]'
                      : 'me-auto border border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink)]'
                  }`}
                >
                  {m.content}
                </div>
              ))
            )}
            {sending && (
              <div className="flex items-center gap-2 text-xs text-[var(--color-muted)]">
                <Loader2 size={14} className="animate-spin" />
                {t('sending')}
              </div>
            )}
          </div>

          {serverError && (
            <p
              role="alert"
              className="mt-3 rounded-[var(--radius-input)] border border-[var(--color-error)] bg-[var(--color-error-wash)] px-4 py-2 text-sm text-[var(--color-error)]"
            >
              {serverError}
            </p>
          )}

          <form onSubmit={onSend} className="mt-3 flex items-center gap-2">
            <input
              data-testid="manager-chat-input"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={t('managerChatPlaceholder')}
              aria-label={t('managerChatPlaceholder')}
              className="input-field flex-1"
              disabled={sending}
            />
            <button
              type="submit"
              data-testid="manager-chat-send"
              disabled={sending || !input.trim()}
              className="btn-primary min-h-11 px-4"
            >
              {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} className="rtl:-scale-x-100" />}
              <span className="hidden sm:inline">{t('send')}</span>
            </button>
          </form>

          <button
            type="button"
            data-testid="manager-chat-finish"
            onClick={onFinish}
            disabled={finishing || sending}
            className="btn-secondary mt-2 min-h-11 w-full"
          >
            {finishing ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
            {finishing ? t('managerChatFinishing') : t('managerChatFinish')}
          </button>

          <p className="mt-2 flex items-center justify-center gap-1 text-[11px] text-[var(--color-muted)]">
            <Sparkles size={11} />
            {t('managerChatHint')}
          </p>
        </section>
      </main>
    </div>
  )
}