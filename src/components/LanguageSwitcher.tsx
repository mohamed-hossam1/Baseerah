'use client'

import { useI18n } from '@/context/I18nContext'
import type { Locale } from '@/lib/i18n'

const OPTIONS: { value: Locale; label: string }[] = [
  { value: 'ar', label: 'عربي' },
  { value: 'en', label: 'EN' },
]

export default function LanguageSwitcher({
  className = '',
  variant,
}: {
  className?: string
  variant?: 'light' | 'dark'
}) {
  const { locale, setLocale, t } = useI18n()
  const isDark = variant === 'dark' || /border-white|bg-white\/|graphite|text-white/.test(className)

  const trayClass = isDark
    ? 'border-[var(--color-graphite-2)] bg-[var(--color-graphite)]'
    : 'border-[var(--color-rule)] bg-[var(--color-paper-3)]'

  return (
    <div
      role="group"
      aria-label={t('switchLanguage')}
      dir="ltr"
      className={`inline-flex shrink-0 items-center gap-0.5 rounded-[var(--radius-input)] border p-0.5 ${trayClass} ${className}`}
    >
      {OPTIONS.map((option) => {
        const active = locale === option.value
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setLocale(option.value)}
            aria-pressed={active}
            className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-input)] px-2.5 text-xs font-medium outline-none transition-[background-color,color,box-shadow,transform] duration-[var(--dur-micro)] ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)] active:translate-y-px ${
              active
                ? isDark
                  ? 'bg-[var(--color-accent)] text-[var(--color-accent-ink)] shadow-[var(--shadow-key-accent)]'
                  : 'bg-[var(--color-key-face)] text-[var(--color-ink)] shadow-[var(--shadow-card)]'
                : isDark
                  ? 'text-[var(--color-graphite-muted)] hover:bg-[var(--color-graphite-2)] hover:text-[var(--color-graphite-ink)]'
                  : 'text-[var(--color-muted)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-ink)]'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}