'use client'

import { useState, type FormEvent, type ReactNode } from 'react'
import { ArrowUpRight, ScanEye, ShieldCheck } from 'lucide-react'
import Brand from '../Brand'
import LanguageSwitcher from '../LanguageSwitcher'
import { useTranslate } from '@/context/I18nContext'

export default function AuthLayout({
  children,
  title,
  subtitle,
  eyebrow,
  panel,
  alignTop = false,
}: {
  children: ReactNode
  title: string
  subtitle: string
  eyebrow?: ReactNode
  panel?: ReactNode
  alignTop?: boolean
}) {
  const isTop = alignTop
  const t = useTranslate()

  const evidenceSteps = [
    { title: t('lpTermEvaluationMatrix'), desc: t('lpPStep3CardSub') },
    { title: t('lpTermBlindScreening'), desc: t('lpTabScreeningDesc') },
    { title: t('lpTermScreeningCall'), desc: t('lpPStep4Desc') },
    { title: t('lpTermDecisionCard'), desc: t('lpPStep5CardSub') },
  ]

  return (
    <div className="grid min-h-[100dvh] bg-[var(--color-paper)] lg:grid-cols-2">
      <div className="flex min-w-0 flex-col px-6 py-6 sm:px-10 lg:px-14 xl:px-20">
        <header className="mx-auto flex w-full max-w-md items-center justify-between gap-4 pb-2">
          <Brand />
          <LanguageSwitcher />
        </header>
        <div
          className={`mx-auto flex w-full max-w-md flex-1 flex-col ${
            isTop ? 'justify-start pt-6 sm:pt-8' : 'justify-center py-6 sm:py-10'
          }`}
        >
          {eyebrow && <div className="mb-4">{eyebrow}</div>}
          <h1 className="font-[family-name:var(--font-display)] text-[length:var(--text-2xl)] font-semibold leading-[1.15] tracking-[var(--tracking-display)] text-[var(--color-ink)] sm:text-[length:var(--text-3xl)] rtl:tracking-normal">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-2)]">{subtitle}</p>
          <div className="mt-6 sm:mt-8">{children}</div>
        </div>
        <footer className="mx-auto mt-auto w-full max-w-md pt-4">
          <p className="text-xs text-[var(--color-muted)]">{t('authFooterTagline')}</p>
        </footer>
      </div>
      <aside className="relative hidden w-full min-w-0 flex-col justify-center overflow-hidden border-s border-[var(--color-graphite-2)] bg-[var(--color-graphite)] p-8 text-[var(--color-graphite-ink)] lg:flex xl:p-12 2xl:p-16">
        {panel ?? (
          <>
            <div>
              <span className="inline-flex w-fit items-center gap-2 rounded-[var(--radius-input)] border border-[var(--color-graphite-2)] bg-[var(--color-graphite-2)] px-3 py-1.5 text-xs font-medium text-[var(--color-graphite-ink)]">
                <ScanEye size={14} strokeWidth={1.7} className="shrink-0 text-[var(--color-accent-2)]" />
                {t('yourAiHiringAssistant')}
              </span>
              <h2 className="mt-6 font-[family-name:var(--font-display)] text-[clamp(1.875rem,3vw,3.25rem)] font-semibold leading-[1.08] tracking-[var(--tracking-display)] text-[var(--color-graphite-ink)] rtl:tracking-normal">
                {t('marketingHireWithEvidence')}
                <br />
                {t('marketingNotGuesswork')}
              </h2>
              <p className="mt-4 max-w-md text-sm leading-7 text-[var(--color-graphite-muted)]">
                {t('marketingSubtitle')}
              </p>
            </div>
            <div className="mt-8 divide-y divide-[var(--color-graphite-2)] border-y border-[var(--color-graphite-2)]">
              {evidenceSteps.map((step, idx) => (
                <div key={step.title} className="flex items-start gap-3.5 py-3.5">
                  <span className="mt-0.5 shrink-0 font-[family-name:var(--font-display)] text-xs font-semibold tabular-nums text-[var(--color-graphite-muted)]">
                    {idx + 1}.
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[var(--color-graphite-ink)]">{step.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-graphite-muted)]">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 flex items-center justify-between gap-4 border-t border-[var(--color-graphite-2)] pt-5 text-xs text-[var(--color-graphite-muted)]">
              <span className="flex items-center gap-2">
                <ShieldCheck size={16} strokeWidth={1.7} className="shrink-0" />
                {t('yourWorkspaceYourDecisions')}
              </span>
              <ArrowUpRight size={18} strokeWidth={1.7} className="shrink-0 text-[var(--color-accent-2)] rtl:-scale-x-100" />
            </div>
          </>
        )}
      </aside>
    </div>
  )
}

export function AuthField(props: {
  label: string
  type: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  autoComplete?: string
  disabled?: boolean
  readOnly?: boolean
  helper?: ReactNode
  status?: ReactNode
  error?: ReactNode
  invalid?: boolean
  onBlur?: () => void
}) {
  const isLtrField = props.type === 'email' || props.type === 'password' || props.type === 'tel'
  const hasError = Boolean(props.invalid || props.error)
  const hasMessage = Boolean(props.error || props.status || props.helper)

  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-[var(--color-ink-2)]">
        <span className="text-[var(--color-error)]">*</span> {props.label}
      </span>
      <input
        type={props.type}
        dir={isLtrField ? 'ltr' : undefined}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        onBlur={props.onBlur}
        placeholder={props.placeholder}
        className={`input-field ${isLtrField ? 'text-left placeholder:text-start' : ''}`}
        autoComplete={
          props.autoComplete ??
          (props.type === 'email'
            ? 'email'
            : props.type === 'password'
              ? 'current-password'
              : props.type === 'tel'
                ? 'tel'
                : 'organization')
        }
        disabled={props.disabled}
        readOnly={props.readOnly}
        aria-invalid={hasError || undefined}
        required
      />
      {hasMessage && (
        <span
          className={`mt-1.5 flex flex-wrap items-center gap-2 text-xs ${
            hasError ? 'text-[var(--color-error)]' : 'text-[var(--color-muted)]'
          }`}
        >
          {props.error}
          {props.status}
          {props.helper}
        </span>
      )}
    </label>
  )
}

export function useAuthError() {
  const t = useTranslate()
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const run = async (fn: () => Promise<string | null>) => {
    setError(null)
    setNotice(null)
    setBusy(true)
    try {
      const err = await fn()
      if (err) setError(err)
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errorGeneric'))
    } finally {
      setBusy(false)
    }
  }

  const wrap = (e: FormEvent, fn: () => Promise<void>) => {
    e.preventDefault()
    void fn()
  }

  return { error, setError, notice, setNotice, busy, run, wrap }
}