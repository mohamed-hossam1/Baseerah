import type React from 'react'
import { cn } from '@/shared/lib/utils'

/** Rounded window chrome used by the product mockups. */
export function MockWindow({
  title,
  className,
  bodyClassName,
  children,
}: {
  title?: React.ReactNode
  className?: string
  bodyClassName?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn('overflow-hidden rounded-xl border border-white bg-white shadow-sm', className)}>
      {title != null && (
        <div className="flex h-9 items-center justify-between border-b border-slate-200/70 bg-white/70 px-3">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-300" />
            <span className="h-2 w-2 rounded-full bg-amber-300" />
            <span className="h-2 w-2 rounded-full bg-emerald-300" />
          </div>
          <span className="text-[11px] font-semibold text-slate-structure">{title}</span>
          <span className="w-8" />
        </div>
      )}
      <div className={cn('p-3', bodyClassName)}>{children}</div>
    </div>
  )
}

type PillTone = 'primary' | 'demonstrated' | 'claimed' | 'notfound' | 'neutral' | 'risk'

const pillTones: Record<PillTone, string> = {
  primary: 'bg-primary/10 text-primary border-primary/20',
  demonstrated: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  claimed: 'bg-amber-50 text-amber-700 border-amber-200',
  notfound: 'bg-slate-100 text-slate-500 border-slate-200',
  neutral: 'bg-white text-slate-structure border-slate-200',
  risk: 'bg-rose-50 text-rose-600 border-rose-200',
}

export function StatusPill({
  tone = 'neutral',
  className,
  children,
}: {
  tone?: PillTone
  className?: string
  children: React.ReactNode
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold leading-none',
        pillTones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

/** Colored circle avatar with an initial, used instead of stock photography. */
export function MiniAvatar({ name, className }: { name: string; className?: string }) {
  const palettes = [
    'from-primary to-purple-accent',
    'from-cyan-electric to-primary',
    'from-pink-electric to-primary',
    'from-gold-electric to-pink-electric',
  ]
  const idx = name.charCodeAt(0) % palettes.length
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex h-[50.9px] w-[50.9px] shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-lg font-semibold text-white',
        palettes[idx],
        className,
      )}
    >
      {name.trim().charAt(0)}
    </span>
  )
}

/** Small rounded tile holding a lucide icon. */
export function IconTile({
  icon,
  className,
}: {
  icon: React.ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        'flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-primary shadow-sm',
        className,
      )}
    >
      {icon}
    </span>
  )
}

/** Thin animated connector used between mock nodes. */
export function Connector({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 8" className={cn('h-2 w-full', className)} aria-hidden preserveAspectRatio="none">
      <path d="M0 4 H120" stroke="#fff" strokeWidth="6" opacity="0.55" fill="none" />
      <path
        d="M0 4 H120"
        stroke="currentColor"
        className="text-primary path-dash"
        strokeWidth="2"
        fill="none"
      />
    </svg>
  )
}