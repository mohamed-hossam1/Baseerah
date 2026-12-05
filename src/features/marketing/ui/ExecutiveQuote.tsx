import { useTranslate } from '@/context/I18nContext'

export default function ExecutiveQuote() {
  const t = useTranslate()

  return (
    <section className="w-full border-b border-[var(--color-rule)] bg-[var(--color-paper-2)] py-12 sm:py-16">
      <div className="container max-w-3xl">
        <blockquote className="font-[family-name:var(--font-display)] text-[length:var(--text-xl)] font-medium leading-[1.35] text-[var(--color-ink)] sm:text-[length:var(--text-2xl)]">
          {t('lpQuoteText')}
        </blockquote>
        <div className="mt-5 flex flex-col gap-1 border-t border-[var(--color-rule)] pt-4">
          <cite className="font-[family-name:var(--font-display)] text-[length:var(--text-sm)] font-medium not-italic text-[var(--color-ink)]">
            {t('lpQuoteAuthor')}
          </cite>
          <span className="text-[length:var(--text-xs)] text-[var(--color-muted)]">{t('lpQuoteRole')}</span>
        </div>
      </div>
    </section>
  )
}