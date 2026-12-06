import type React from 'react'
import { Link } from '@/shared/i18n'
import { ROUTES } from '@/shared/routes'
import { cn } from '@/shared/lib/utils'

export type MarketingCtaSize = 'sm' | 'default' | 'lg' | 'wide'
export type MarketingCtaVariant = 'primary' | 'secondary'

export interface MarketingCtaProps extends Omit<React.ComponentPropsWithoutRef<typeof Link>, 'href'> {
  href?: React.ComponentPropsWithoutRef<typeof Link>['href']
  size?: MarketingCtaSize
  variant?: MarketingCtaVariant
  labelClassName?: string
  onClick?: () => void
}

const sizeClasses: Record<MarketingCtaSize, string> = {
  sm: 'min-h-11 px-4 text-[length:var(--text-xs)] sm:text-[length:var(--text-sm)]',
  default: 'min-h-11 px-6 text-[length:var(--text-sm)]',
  lg: 'min-h-12 px-7 text-[length:var(--text-md)]',
  wide: 'min-h-11 w-full px-6 text-[length:var(--text-sm)]',
}

export function MarketingCta({
  href,
  children,
  size = 'default',
  variant = 'primary',
  className,
  labelClassName,
  onClick,
  ...props
}: MarketingCtaProps) {
  const variantClass = variant === 'secondary' ? 'btn-secondary' : 'btn-primary'
  const classes = cn(variantClass, sizeClasses[size], className)
  const label = (
    <span className={cn('inline-flex items-center justify-center gap-2', labelClassName)}>{children}</span>
  )

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={classes} {...(props as React.ComponentPropsWithoutRef<'button'>)}>
        {label}
      </button>
    )
  }

  return (
    <Link href={href ?? ROUTES.APP.SIGNUP} className={classes} {...props}>
      {label}
    </Link>
  )
}