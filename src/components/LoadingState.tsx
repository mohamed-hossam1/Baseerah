'use client'

import { useEffect, useState } from 'react'
import { useTranslate } from '@/context/I18nContext'
import Skeleton from './Skeleton'

interface LoadingStateProps {
  label?: string
  fullScreen?: boolean
}

export default function LoadingState({ fullScreen = false, label }: LoadingStateProps = {}) {
  const t = useTranslate()
  const resolvedLabel = label ?? t('loading')
  const [revealed, setRevealed] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setRevealed(true), 120)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div
      role="status"
      aria-label={resolvedLabel}
      aria-busy="true"
      className={
        fullScreen
          ? 'fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-[var(--color-paper-2)] p-6 select-none'
          : 'flex min-h-[320px] flex-1 flex-col items-center justify-center gap-6 bg-[var(--color-paper-2)] p-8 select-none'
      }
    >
      <div
        dir="ltr"
        className={`flex flex-col items-center gap-4 transition-opacity duration-[var(--dur-micro)] ease-[var(--ease-out)] ${
          revealed ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <img
          src="/brand/baseerah-logo.png"
          alt="Baseerah — بصيرة"
          width={38}
          height={28}
          className="h-7 w-auto shrink-0 object-contain"
        />
        <div className="flex w-48 flex-col items-center gap-2">
          <Skeleton width="100%" height="8px" rounded="rounded-[var(--radius-input)]" />
          <Skeleton width="70%" height="8px" rounded="rounded-[var(--radius-input)]" />
        </div>
      </div>
      <span className="text-xs font-medium text-[var(--color-muted)]">{resolvedLabel}</span>
    </div>
  )
}