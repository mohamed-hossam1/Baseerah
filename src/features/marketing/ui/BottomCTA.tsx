'use client'

import { ArrowRight } from 'lucide-react'
import { useTranslate } from '@/context/I18nContext'
import { ROUTES } from '@/shared/routes'
import { MarketingCta } from './MarketingCta'
import DemoCta from './DemoCta'

export default function BottomCTA({ isAuthenticated = false }: { isAuthenticated?: boolean } = {}) {
  const t = useTranslate()

  return (
    <section className="w-full border-t border-[var(--color-rule)] bg-[var(--color-paper-2)] py-14 sm:py-16 lg:py-20">
      <div className="container">
        <div className="panel-cut relative overflow-hidden bg-[var(--color-key-face)] p-6 sm:p-10 lg:p-12">
          <div className="cobalt-cell-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />

          <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center lg:gap-12">
            <div className="min-w-0 max-w-2xl">
              <div className="mb-4 h-[3px] w-12 rounded-full bg-[var(--color-accent)]" aria-hidden="true" />
              <h2 className="font-[family-name:var(--font-display)] text-[length:var(--text-section)] font-semibold leading-[1.08] text-[var(--color-ink)]">
                {t('lpCtaTitle1')}{' '}
                <span className="text-[var(--color-accent-deep)]">{t('lpCtaTitle2')}</span>
              </h2>
              <p className="mt-3 max-w-[52ch] text-[length:var(--text-sm)] leading-[1.65] text-[var(--color-ink-2)] sm:text-[length:var(--text-md)]">
                {t('lpCtaDesc')}
              </p>
            </div>

            <div className="flex shrink-0 flex-col items-stretch gap-3 sm:items-start lg:items-end">
              {isAuthenticated ? (
                <MarketingCta href={ROUTES.APP.WORKSPACE} size="lg">
                  {t('lpNavDashboard')}
                  <ArrowRight size={16} className="rtl:-scale-x-100" aria-hidden="true" />
                </MarketingCta>
              ) : (
                <>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <DemoCta size="lg" />
                    <MarketingCta href={ROUTES.APP.SIGNUP} variant="secondary" size="lg">
                      {t('lpNavGetStarted')}
                      <ArrowRight size={16} className="rtl:-scale-x-100" aria-hidden="true" />
                    </MarketingCta>
                  </div>
                  <p className="text-[length:var(--text-xs)] text-[var(--color-muted)]">{t('heroNote')}</p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
