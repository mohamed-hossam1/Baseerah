'use client'

import { useTranslate } from '@/context/I18nContext'
import { ROUTES } from '@/shared/routes'
import { MarketingCta } from './MarketingCta'
import DemoCta from './DemoCta'

export default function BottomCTA({ isAuthenticated = false }: { isAuthenticated?: boolean } = {}) {
  const t = useTranslate()

  return (
    <section className="w-full bg-[var(--color-graphite)] py-12 text-[var(--color-graphite-ink)] sm:py-16">
      <div className="container">
        <div className="flex flex-col justify-between gap-6 rounded-[var(--radius-card)] border border-[var(--color-graphite-2)] bg-[var(--color-graphite-2)]/40 p-6 sm:p-8 lg:flex-row lg:items-center lg:p-10">
          <div className="min-w-0">
            <h2 className="font-[family-name:var(--font-display)] text-[length:var(--text-section)] font-semibold leading-[1.08] text-[var(--color-graphite-ink)]">
              {t('lpCtaTitle1')} {t('lpCtaTitle2')}
            </h2>
            <p className="mt-3 max-w-[48ch] text-[length:var(--text-sm)] leading-[1.6] text-[var(--color-graphite-muted)] sm:text-[length:var(--text-md)]">
              {t('lpCtaDesc')}
            </p>
          </div>

          <div className="shrink-0">
            {isAuthenticated ? (
              <MarketingCta href={ROUTES.APP.WORKSPACE}>{t('lpNavDashboard')}</MarketingCta>
            ) : (
              <DemoCta />
            )}
          </div>
        </div>
      </div>
    </section>
  )
}