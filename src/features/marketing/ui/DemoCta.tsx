'use client'

import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { MarketingCta, type MarketingCtaSize } from './MarketingCta'
import { useTranslate, useLocaleRouter } from '@/context/I18nContext'

/** Primary marketing CTA that opens the functional guest demo. */
export default function DemoCta({
  size = 'default',
  className,
  children,
}: {
  size?: MarketingCtaSize
  className?: string
  children?: React.ReactNode
}) {
  const t = useTranslate()
  const router = useLocaleRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)

  const onClick = async () => {
    if (busy) return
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
    <div className={className}>
      <MarketingCta size={size} onClick={onClick} aria-busy={busy || undefined}>
        {busy ? (
          <span className="inline-flex items-center gap-2">
            <Loader2 size={16} className="animate-spin" />
            {t('lpDemoOpening')}
          </span>
        ) : (
          children ?? t('lpDemoStart')
        )}
      </MarketingCta>
      {error && (
        <p role="alert" className="mt-2 text-center text-xs text-[var(--color-error)]">
          {t('demoErrorGeneric')}
        </p>
      )}
    </div>
  )
}