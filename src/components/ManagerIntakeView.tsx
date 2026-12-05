'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AlertTriangle, Check, Loader2, MessageSquare, Send, Sparkles } from 'lucide-react'
import Brand from './Brand'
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
    <div className="flex min-h-[100dvh] flex-col bg-lavender-canvas">
      <header className="bg-cosmic-card px-5 py-4">
        <Brand light />
      </header>

      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col p-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:p-6">
        <section className="card flex flex-1 flex-col p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[.14em] text-primary-600">{t('managerIntakeTitle')}</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink-900">{form.jobTitle}</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-600">{t('managerIntakeMobileSubtitle')}</p>

          <div
            ref={historyRef}
            data-testid="manager-chat-history"
            className="sleek-scrollbar mt-4 max-h-[50vh] min-h-40 flex-1 space-y-2 overflow-y-auto rounded-xl bg-ink-50 p-3"
          >
            {messages.length === 0 ? (
              <p className="flex h-full min-h-32 flex-col items-center justify-center gap-2 text-center text-xs text-ink-400">
                <MessageSquare size={20} />
                {t('managerChatEmpty')}
              </p>
            ) : (
              messages.map((m, index) => (
                <div
                  key={index}
                  data-testid="manager-chat-message"
                  data-role={m.role}
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${
                    m.role === 'user'
                      ? 'ms-auto bg-primary-500 text-white'
                      : 'me-auto border border-ink-200 bg-white text-ink-800'
                  }`}
                >
                  {m.content}
                </div>
              ))
            )}
            {sending && (
              <div className="flex items-center gap-2 text-xs text-ink-400">
                <Loader2 size={14} className="animate-spin" />
                {t('sending')}
              </div>
            )}
          </div>

          {serverError && (
            <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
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
              className="btn-primary px-4"
            >
              {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              <span className="hidden sm:inline">{t('send')}</span>
            </button>
          </form>

          <button
            type="button"
            data-testid="manager-chat-finish"
            onClick={onFinish}
            disabled={finishing || sending}
            className="btn-secondary mt-2 w-full"
          >
            {finishing ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
            {finishing ? t('managerChatFinishing') : t('managerChatFinish')}
          </button>

          <p className="mt-2 flex items-center justify-center gap-1 text-[11px] text-ink-400">
            <Sparkles size={11} />
            {t('managerChatHint')}
          </p>
        </section>
      </main>
    </div>
  )
}