import type React from 'react'
import { Check, CircleHelp, Minus } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

export type EvidenceTone = 'accent' | 'demonstrated' | 'claimed' | 'notfound' | 'neutral' | 'risk'

const toneConfig: Record<EvidenceTone, { icon: typeof Check; paper: string; graphite: string }> = {
  accent: { icon: CircleHelp, paper: 'text-[var(--color-accent-deep)]', graphite: 'text-[var(--color-accent-2)]' },
  demonstrated: { icon: Check, paper: 'text-[var(--color-success)]', graphite: 'text-[var(--color-success-wash)]' },
  claimed: { icon: CircleHelp, paper: 'text-[var(--color-warning)]', graphite: 'text-[var(--color-warning-wash)]' },
  notfound: { icon: Minus, paper: 'text-[var(--color-muted)]', graphite: 'text-[var(--color-graphite-muted)]' },
  neutral: { icon: Minus, paper: 'text-[var(--color-ink-2)]', graphite: 'text-[var(--color-graphite-ink)]' },
  risk: { icon: CircleHelp, paper: 'text-[var(--color-error)]', graphite: 'text-[var(--color-error-wash)]' },
}

export function StatusPill({
  tone = 'neutral',
  surface = 'paper',
  className,
  children,
}: {
  tone?: EvidenceTone
  surface?: 'paper' | 'graphite'
  className?: string
  children: React.ReactNode
}) {
  const { icon: Icon, paper, graphite } = toneConfig[tone]
  const toneClass = surface === 'graphite' ? graphite : paper
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap font-[family-name:var(--font-display)] text-[length:var(--text-xs)] font-medium leading-none',
        toneClass,
        className,
      )}
    >
      <Icon size={13} strokeWidth={2} className="shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </span>
  )
}

/** Small ruled tile holding a lucide icon in Cobalt style. */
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
        'flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-accent-deep)]',
        className,
      )}
    >
      {icon}
    </span>
  )
}