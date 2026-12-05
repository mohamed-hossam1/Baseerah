import { Plus } from 'lucide-react'
import { useTranslate } from '@/context/I18nContext'

export default function PricingFAQ() {
  const t = useTranslate()
  const FAQ_ITEMS = [
    { q: t('lpFaqQ1'), a: t('lpFaqA1') },
    { q: t('lpFaqQ2'), a: t('lpFaqA2') },
    { q: t('lpFaqQ3'), a: t('lpFaqA3') },
    { q: t('lpFaqQ4'), a: t('lpFaqA4') },
    { q: t('lpFaqQ5'), a: t('lpFaqA5') },
  ]

  return (
    <section id="faq" className="w-full bg-[var(--color-paper)] py-14 sm:py-16 lg:py-20">
      <div className="container max-w-3xl">
        <h2 className="font-[family-name:var(--font-display)] text-[length:var(--text-section)] font-semibold leading-[1.08] text-[var(--color-ink)]">
          {t('lpFaqTitle')}
        </h2>

        <div className="panel-cut faq-group mt-6 divide-y divide-[var(--color-rule)] overflow-hidden">
          {FAQ_ITEMS.map((item, index) => (
            <details key={item.q} name="pricing-faq" open={index === 0} className="faq-item group">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 text-[length:var(--text-sm)] font-medium text-[var(--color-ink)] marker:hidden hover:bg-[var(--color-paper-2)] sm:px-5 sm:text-[length:var(--text-md)]">
                <span>{item.q}</span>
                <Plus
                  size={16}
                  strokeWidth={1.8}
                  className="faq-chevron shrink-0 text-[var(--color-muted)]"
                  aria-hidden="true"
                />
              </summary>
              <p className="border-t border-[var(--color-rule)] bg-[var(--color-paper-2)]/60 px-4 py-3.5 text-[length:var(--text-sm)] leading-[1.65] text-[var(--color-ink-2)] sm:px-5">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}