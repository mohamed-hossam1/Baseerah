'use client'

import { useState, type FormEvent } from 'react'
import { Loader2, UserPlus } from 'lucide-react'
import AuthLayout, { AuthField } from '@/components/auth/AuthLayout'
import { Link } from '@/shared/i18n'
import { useTranslate, useLocaleRouter } from '@/context/I18nContext'

export default function SignUpPage() {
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
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = (await res.json()) as { ok: boolean; error?: string }
      if (!res.ok || !data.ok) {
        if (data.error === 'email_exists') setError(t('signUpErrorExists'))
        else if (data.error === 'weak_password') setError(t('signUpErrorWeak'))
        else setError(t('signUpErrorGeneric'))
        setBusy(false)
        return
      }
      router.push('/workspace')
      router.refresh()
    } catch {
      setError(t('signUpErrorGeneric'))
      setBusy(false)
    }
  }

  return (
    <AuthLayout title={t('signUpTitle')} subtitle={t('signUpSubtitle')}>
      <form onSubmit={onSubmit} className="space-y-4">
        <AuthField label={t('emailLabel')} type="email" value={email} onChange={setEmail} placeholder={t('emailPlaceholder')} autoComplete="email" disabled={busy} />
        <AuthField label={t('passwordLabel')} type="password" value={password} onChange={setPassword} placeholder={t('passwordPlaceholder')} autoComplete="new-password" disabled={busy} />
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <UserPlus size={16} />}
          {busy ? t('creatingAccount') : t('signUpSubmit')}
        </button>
      </form>

      <p className="mt-6 text-sm text-ink-600">
        {t('haveAccount')}{' '}
        <Link href="/signin" className="font-semibold text-primary-600 hover:text-primary-700">{t('signInLink')}</Link>
      </p>
    </AuthLayout>
  )
}