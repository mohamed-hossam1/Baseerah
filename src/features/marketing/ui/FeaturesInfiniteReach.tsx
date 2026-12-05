import { ShieldCheck, UserCheck } from 'lucide-react'
import { useTranslate } from '@/context/I18nContext'

export default function FeaturesInfiniteReach() {
  const t = useTranslate()

  const items = [
    {
      icon: ShieldCheck,
      title: `${t('lpF3SmallTitle1')} ${t('lpF3SmallTitle2')}`,
      desc: t('lpF3SmallDesc'),
      term: t('lpTermBlindScreening'),
    },
    {
      icon: UserCheck,
      title: `${t('lpF3SeeTitle1')} ${t('lpF3SeeTitle2')}`,
      desc: t('lpF3SeeDesc'),
      term: t('lpTermOpenRisk'),
    },
  ]

  return (
    <section className="w-full border-b border-[var(--color-rule)] bg-[var(--color-paper)] py-10 sm:py-12">
      <div className="container">
        <div className="panel-cut grid grid-cols-1 overflow-hidden md:grid-cols-2">
          {items.map(({ icon: Icon, title, desc, term }, idx) => (
            <article
              key={term}
              className={`flex flex-col gap-3 p-5 sm:p-6 ${
                idx === 0 ? 'border-b border-[var(--color-rule)] md:border-b-0 md:border-e' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-accent-deep)]">
                  <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <span className="font-[family-name:var(--font-display)] text-[length:var(--text-xs)] font-medium text-[var(--color-muted)]">
                  {term}
                </span>
              </div>
              <div>
                <h3 className="font-[family-name:var(--font-display)] text-[length:var(--text-lg)] font-medium leading-[1.25] text-[var(--color-ink)]">
                  {title}
                </h3>
                <p className="mt-2 text-[length:var(--text-sm)] leading-[1.6] text-[var(--color-ink-2)]">{desc}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}