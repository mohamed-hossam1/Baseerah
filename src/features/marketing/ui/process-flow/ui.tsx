import type React from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

export function WorkflowStageRow({
  step,
  title,
  description,
  detail,
  artifact,
  open,
  onToggle,
}: {
  step: number
  title: string
  description: string
  detail: string
  artifact: string
  open: boolean
  onToggle: () => void
}) {
  return (
    <div className={cn('transition-colors duration-[var(--dur-micro)]', open ? 'bg-[var(--color-paper-2)]' : 'bg-[var(--color-paper)]')}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="grid w-full grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-4 text-start sm:gap-4 sm:px-5"
      >
        <span className="w-5 shrink-0 font-[family-name:var(--font-display)] text-[length:var(--text-md)] font-semibold tabular-nums text-[var(--color-accent-deep)]">
          {step}.
        </span>
        <div className="min-w-0">
          <h3 className="font-[family-name:var(--font-display)] text-[length:var(--text-md)] font-medium leading-[1.3] text-[var(--color-ink)]">
            {title}
          </h3>
          <p className="mt-1 text-[length:var(--text-sm)] leading-[1.6] text-[var(--color-ink-2)]">{description}</p>
        </div>
        <ChevronDown
          size={16}
          strokeWidth={1.8}
          aria-hidden="true"
          className={cn(
            'shrink-0 text-[var(--color-muted)] transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)]',
            open && 'rotate-180',
          )}
        />
      </button>
      {open && (
        <div className="flex flex-col gap-1.5 px-4 pb-4 ps-12 pe-10 sm:px-5 sm:pb-5 sm:ps-[3.25rem]">
          <span dir="ltr" className="font-mono text-[length:var(--text-xs)] text-[var(--color-muted)] rtl:text-start">
            {artifact}
          </span>
          <p className="text-[length:var(--text-xs)] leading-[1.6] text-[var(--color-ink-2)]">{detail}</p>
        </div>
      )}
    </div>
  )
}

export function StageArtifact({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-mono text-[length:var(--text-xs)] tabular-nums text-[var(--color-accent-deep)]">
      {children}
    </span>
  )
}