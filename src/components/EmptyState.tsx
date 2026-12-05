import { Link } from '@/shared/i18n'
import type { LucideIcon } from 'lucide-react'

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon
  title: string
  description: string
  action?: { to: string; label: string }
}) {
  return (
    <div className="card flex min-h-64 flex-col items-center justify-center border-[var(--color-rule)] bg-[var(--color-paper)] px-6 py-12 text-center">
      <span className="mb-5 flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper-2)] text-[var(--color-accent)]">
        <Icon size={22} strokeWidth={1.7} />
      </span>
      <h2 className="font-[family-name:var(--font-display)] text-[length:var(--text-lg)] font-semibold tracking-[var(--tracking-display)] text-[var(--color-ink)] rtl:tracking-normal">
        {title}
      </h2>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-[var(--color-ink-2)]">{description}</p>
      {action && (
        <Link href={action.to} className="btn-primary mt-6">
          {action.label}
        </Link>
      )}
    </div>
  )
}