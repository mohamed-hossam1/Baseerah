import type React from 'react'
import { cn } from '@/shared/lib/utils'

export interface SectionHeaderProps {
  title: React.ReactNode
  description?: React.ReactNode
  theme?: 'paper' | 'graphite'
  align?: 'center' | 'start'
  className?: string
  titleClassName?: string
  descriptionClassName?: string
  children?: React.ReactNode
}

export function SectionHeader({
  title,
  description,
  theme = 'paper',
  align = 'start',
  className,
  titleClassName,
  descriptionClassName,
  children,
}: SectionHeaderProps) {
  const isGraphite = theme === 'graphite'
  const isCenter = align === 'center'

  return (
    <div
      className={cn(
        'w-full',
        isCenter ? 'mx-auto max-w-3xl text-center' : 'text-start',
        className,
      )}
    >
      <h2
        className={cn(
          'font-[family-name:var(--font-display)] text-[length:var(--text-section)] font-semibold leading-[1.08] tracking-[var(--tracking-display)] rtl:tracking-normal',
          isGraphite ? 'text-[var(--color-graphite-ink)]' : 'text-[var(--color-ink)]',
          titleClassName,
        )}
      >
        {title}
      </h2>

      {description && (
        <p
          className={cn(
            'mt-3 text-[length:var(--text-md)] leading-[1.6] sm:text-[length:var(--text-lead)]',
            isCenter && 'mx-auto max-w-2xl',
            isGraphite ? 'text-[var(--color-graphite-muted)]' : 'text-[var(--color-ink-2)]',
            descriptionClassName,
          )}
        >
          {description}
        </p>
      )}

      {children}
    </div>
  )
}