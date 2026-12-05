import type React from 'react'
import { cn } from '@/shared/lib/utils'

export interface MarketingCardProps extends React.ComponentPropsWithoutRef<'div'> {
  cut?: boolean
}

export function MarketingCard({ className, cut = true, ...props }: MarketingCardProps) {
  return (
    <div
      className={cn(
        'relative flex min-w-0 flex-col p-6 sm:p-8',
        cut ? 'panel-cut' : 'card',
        className,
      )}
      {...props}
    />
  )
}

export function MarketingCardHeader({ className, ...props }: React.ComponentPropsWithoutRef<'div'>) {
  return <div className={cn('mt-4', className)} {...props} />
}

export function MarketingCardTitle({ className, ...props }: React.ComponentPropsWithoutRef<'h3'>) {
  return (
    <h3
      className={cn(
        'font-[family-name:var(--font-display)] text-[length:var(--text-title)] font-medium leading-[1.2] text-[var(--color-ink)]',
        className,
      )}
      {...props}
    />
  )
}

export function MarketingCardDescription({ className, ...props }: React.ComponentPropsWithoutRef<'p'>) {
  return (
    <p
      className={cn(
        'mt-2 text-[length:var(--text-sm)] leading-[1.6] text-[var(--color-ink-2)]',
        className,
      )}
      {...props}
    />
  )
}