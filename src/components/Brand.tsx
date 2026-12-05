import { Link } from '@/shared/i18n'

export default function Brand({
  light = false,
  compact = false,
  href = '/',
  className = '',
}: {
  light?: boolean
  compact?: boolean
  href?: string
  className?: string
}) {
  const base = `inline-flex shrink-0 items-center gap-2.5 rounded-[var(--radius-input)] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)] ${light ? 'text-[var(--color-graphite-ink)]' : 'text-[var(--color-ink)]'} ${className}`
  const content = (
    <>
      <img
        src="/brand/baseerah-logo.png"
        width={compact ? 32 : 38}
        height={compact ? 24 : 28}
        alt={compact ? 'Baseerah — بصيرة' : ''}
        className={compact ? 'h-6 w-auto shrink-0 object-contain' : 'h-7 w-auto shrink-0 object-contain'}
      />
      {!compact && (
        <span className="font-[family-name:var(--font-display)] text-base font-semibold tracking-[var(--tracking-display)] rtl:tracking-normal">
          Baseerah
        </span>
      )}
    </>
  )
  return href.startsWith('#') ? (
    <a href={href} aria-label="Baseerah home" className={base}>{content}</a>
  ) : (
    <Link href={href} aria-label="Baseerah home" className={base}>{content}</Link>
  )
}