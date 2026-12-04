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
  const base = `inline-flex shrink-0 items-center gap-2.5 ${light ? 'text-white' : 'text-ink-900'} ${className}`
  const content = (
    <img
      src="/brand/baseerah-logo.png"
      width={compact ? 36 : 44}
      height={compact ? 26 : 32}
      alt="Baseerah — بصيرة"
      className="h-8 w-auto shrink-0 object-contain"
    />
  )
  return href.startsWith('#') ? (
    <a href={href} aria-label="Baseerah home" className={base}>{content}</a>
  ) : (
    <Link href={href} aria-label="Baseerah home" className={base}>{content}</Link>
  )
}