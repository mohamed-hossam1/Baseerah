'use client'

import { useState } from 'react'
import { Play, Loader2 } from 'lucide-react'
import { useTranslate, useLocaleRouter } from '@/context/I18nContext'

export default function DemoLoginButton({ className = 'btn-secondary w-full' }: { className?: string }) {
  const t = useTranslate()
  const router = useLocaleRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)

  const onClick = async () => {
    setBusy(true)
    setError(false)
    try {
      const res = await fetch('/api/auth/demo', { method: 'POST' })
      if (!res.ok) throw new Error('demo failed')
      router.push('/workspace')
      router.refresh()
    } catch {
      setError(true)
      setBusy(false)
    }
  }

  return (
    <div>
      <button type="button" onClick={onClick} disabled={busy} aria-busy={busy || undefined} className={className}>
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} strokeWidth={1.8} />}
        {busy ? t('demoLoggingIn') : t('demoLogin')}
      </button>
      {error && (
        <p
          role="alert"
          className="mt-2 rounded-[var(--radius-input)] border border-[var(--color-error)]/30 bg-[var(--color-error-wash)] px-3 py-2 text-xs font-medium text-[var(--color-error)]"
        >
          {t('demoErrorGeneric')}
        </p>
      )}
    </div>
  )
}