'use client'

import { useEffect, useState } from 'react'
import { useTranslate } from '@/context/I18nContext'

interface LoadingStateProps {
  label?: string
  fullScreen?: boolean
}

export default function LoadingState({ fullScreen = false, label }: LoadingStateProps = {}) {
  const t = useTranslate()
  const resolvedLabel = label ?? t('loading')
  const [revealed, setRevealed] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setRevealed(true), 250)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div
      role="status"
      aria-label={resolvedLabel}
      className={
        fullScreen
          ? 'fixed inset-0 z-50 flex items-center justify-center bg-ink-50 p-6 select-none'
          : 'flex min-h-[320px] flex-1 items-center justify-center p-8 select-none'
      }
    >
      <div className="relative flex items-center justify-center">
        <div className="absolute -inset-6 rounded-full bg-primary-500/15 blur-2xl animate-pulse pointer-events-none" />
        <div dir="ltr" className="relative flex items-center justify-center">
          <img
            src="/brand/baseerah-logo.svg"
            alt="Baseerah"
            width="48"
            height="48"
            className="h-12 w-12 shrink-0 object-contain transition-transform duration-700 ease-out"
          />
          <div
            className={`overflow-hidden whitespace-nowrap transition-all duration-700 ease-out ${
              revealed ? 'max-w-[280px] opacity-100' : 'max-w-0 opacity-0 -translate-x-6'
            }`}
          >
            <span className="ps-3 text-3xl font-bold tracking-[-.02em] text-ink-900 inline-block">
              Baseerah<span className="text-primary-500">.</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}