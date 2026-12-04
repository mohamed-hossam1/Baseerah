import type React from 'react'
import { cn } from '@/shared/lib/utils'
import { useTranslate } from '@/context/I18nContext'

export function RocketIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" aria-hidden className="h-[26px] w-[26px] shrink-0 text-slate-structure" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09Z" />
      <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2Z" />
      <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
    </svg>
  )
}

export function Chevron() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="5.301" height="9.023" viewBox="0 0 5.301 9.023" aria-hidden className="rtl:-scale-x-100">
      <path d="M1.781,4.513,5.157,1.138a.495.495,0,0,0,0-.7l-.3-.3a.494.494,0,0,0-.7,0L.144,4.163a.5.5,0,0,0,0,.7L4.159,8.879a.494.494,0,0,0,.7,0l.3-.3a.494.494,0,0,0,0-.7Z" transform="translate(5.301 9.023) rotate(180)" fill="currentColor" />
    </svg>
  )
}

export function CloseIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="7.885" height="7.885" viewBox="0 0 7.885 7.885" aria-hidden>
      <path d="M6.587,7.085a.5.5,0,0,1-.352-.146L-.654.05a.5.5,0,0,1,0-.7.5.5,0,0,1,.7,0L6.939,6.235a.5.5,0,0,1-.352.85Z" fill="currentColor" />
      <path d="M-.3,7.085a.5.5,0,0,1-.352-.146.5.5,0,0,1,0-.7L6.235-.654a.5.5,0,0,1,.7,0,.5.5,0,0,1,0,.7L.05,6.939A.5.5,0,0,1-.3,7.085Z" fill="currentColor" />
    </svg>
  )
}

export function CardShell({ children }: { children: React.ReactNode }) {
  return (
    <article className="process-flow-card-bg relative h-[430px] w-[1024px] max-w-[94vw] rounded-[15.9px] border-b border-white px-[33.39px] py-[36.77px] pl-[36.77px] text-start shadow-[0_-1px_5px_rgba(63,78,136,0.05),0_10px_30px_rgba(63,78,136,0.04)]">
      <div className="absolute left-0 top-[36.77px] h-[49.7px] w-[4.97px] rounded-r-[4.97px] bg-stage-muted" />
      {children}
    </article>
  )
}

export function CardHeader({ title, subtitle, step }: { title: string; subtitle: string; step: number }) {
  const t = useTranslate()
  return (
    <div className="flex items-start justify-between">
      <div className="w-[327.9px] max-w-[70%]">
        <div className="text-[21.8625px] font-bold leading-[1.1] text-primary">{title}</div>
        <p className="mt-[0.3px] text-[14.31px] leading-[1.5] text-slate-structure">{subtitle}</p>
      </div>
      <div className="text-[47.7px] font-light leading-none text-stage-muted">{t('lpStep', { step })}</div>
    </div>
  )
}

/** Small white row used inside the process cards. */
export function ProcessRow({
  label,
  action,
  className,
}: {
  label: string
  action?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex h-[51px] items-center justify-between rounded-[11.925px] border border-white bg-white py-[6.36px] pl-[19.08px] pr-[6.36px]', className)}>
      <span className="text-[13px] font-semibold text-cosmic-canvas">{label}</span>
      {action}
    </div>
  )
}