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
        <AuthField label={t('emailLabel')} type="email" value={email} onChange={setEmail} placeholder={t('emailPlaceholder')} autoComplete="email" disabled={busy} />
        <AuthField label={t('passwordLabel')} type="password" value={password} onChange={setPassword} placeholder={t('passwordPlaceholder')} autoComplete="current-password" disabled={busy} />
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <LogIn size={16} />}
          {busy ? t('signingIn') : t('signInSubmit')}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-ink-400">
        <span className="h-px flex-1 bg-ink-200" />
        {t('orDivider')}
        <span className="h-px flex-1 bg-ink-200" />
      </div>

      <DemoLoginButton />

      <p className="mt-6 text-sm text-ink-600">
        {t('noAccount')}{' '}
        <Link href="/signup" className="font-semibold text-primary-600 hover:text-primary-700">{t('signUpLink')}</Link>
      </p>
    </AuthLayout>
  )
}