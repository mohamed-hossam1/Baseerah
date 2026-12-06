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
  const base = `inline-flex shrink-0 items-center rounded-[var(--radius-input)] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)] ${className}`
  const content = (
    <img
      src={light ? '/brand/baseerah-logo-white.png' : '/brand/baseerah-logo.png'}
      width={compact ? 27 : 34}
      height={compact ? 24 : 30}
      alt="Baseerah — بصيرة"
      className="shrink-0 object-contain"
    />
  )
  return href.startsWith('#') ? (
    <a href={href} aria-label="Baseerah home" className={base}>{content}</a>
  ) : (
    <Link href={href} aria-label="Baseerah home" className={base}>{content}</Link>
  )
}