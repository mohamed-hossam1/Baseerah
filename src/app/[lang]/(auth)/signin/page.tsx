'use client'

import { useState, type FormEvent } from 'react'
import { Loader2, LogIn } from 'lucide-react'
import AuthLayout, { AuthField } from '@/components/auth/AuthLayout'
import DemoLoginButton from '@/components/DemoLoginButton'
import { Link } from '@/shared/i18n'
import { useTranslate, useLocaleRouter } from '@/context/I18nContext'
import { createClient } from '@/lib/supabase/client'

export default function SignInPage() {
  const t = useTranslate()
  const router = useLocaleRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const supabase = createClient()
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (signInError) {
      setError(t('signInErrorInvalid'))
      return
    }
    router.push('/workspace')
    router.refresh()
  }

  return (
    <AuthLayout title={t('signInTitle')} subtitle={t('signInSubtitle')}>
      <form onSubmit={onSubmit} className="space-y-4">
        <AuthField
          label={t('emailLabel')}
          type="email"
          value={email}
          onChange={setEmail}
          placeholder={t('emailPlaceholder')}
          autoComplete="email"
          disabled={busy}
          invalid={Boolean(error)}
        />
        <AuthField
          label={t('passwordLabel')}
          type="password"
          value={password}
          onChange={setPassword}
          placeholder={t('passwordPlaceholder')}
          autoComplete="current-password"
          disabled={busy}
          invalid={Boolean(error)}
        />
        {error && (
          <div
            role="alert"
            className="rounded-[var(--radius-input)] border border-[var(--color-error)]/30 bg-[var(--color-error-wash)] px-3.5 py-2.5 text-sm font-medium text-[var(--color-error)]"
          >
            {error}
          </div>
        )}
        <button type="submit" disabled={busy} aria-busy={busy || undefined} className="btn-primary w-full">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <LogIn size={16} strokeWidth={1.8} />}
          {busy ? t('signingIn') : t('signInSubmit')}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-[var(--color-muted)]">
        <span className="h-px flex-1 bg-[var(--color-rule)]" />
        {t('orDivider')}
        <span className="h-px flex-1 bg-[var(--color-rule)]" />
      </div>

      <DemoLoginButton />

      <p className="mt-6 text-sm text-[var(--color-ink-2)]">
        {t('noAccount')}{' '}
        <Link
          href="/signup"
          className="font-semibold text-[var(--color-accent)] underline-offset-4 hover:text-[var(--color-accent-deep)] hover:underline"
        >
          {t('signUpLink')}
        </Link>
      </p>
    </AuthLayout>
  )
}