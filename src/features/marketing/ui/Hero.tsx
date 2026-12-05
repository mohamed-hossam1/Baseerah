'use client'

import { ArrowRight } from 'lucide-react'
import { useTranslate } from '@/context/I18nContext'
import { ROUTES } from '@/shared/routes'
import { MarketingCta } from './MarketingCta'
import DemoCta from './DemoCta'
import { StatusPill } from './mocks'

const MOCK_CRITERIA = [
  { key: 'lpF2Criterion1', weight: 30 },
  { key: 'lpF2Criterion2', weight: 25 },
  { key: 'lpF2Criterion3', weight: 20 },
  { key: 'lpF2Criterion4', weight: 15 },
] as const

const MOCK_CANDIDATES = [
  {
    nameKey: 'lpMockCandidateA',
    score: '92%',
    levels: ['demonstrated', 'demonstrated', 'demonstrated', 'claimed'] as const,
    credits: ['1.0', '1.0', '1.0', '0.4'] as const,
  },
  {
    nameKey: 'lpMockCandidateB',
    score: '78%',
    levels: ['demonstrated', 'claimed', 'demonstrated', 'claimed'] as const,
    credits: ['1.0', '0.4', '1.0', '0.4'] as const,
  },
  {
    nameKey: 'lpMockCandidateC',
    score: '64%',
    levels: ['demonstrated', 'claimed', 'claimed', 'notfound'] as const,
    credits: ['1.0', '0.4', '0.4', '0.0'] as const,
  },
  {
    nameKey: 'lpMockCandidateD',
    score: '41%',
    levels: ['claimed', 'claimed', 'notfound', 'notfound'] as const,
    credits: ['0.4', '0.4', '0.0', '0.0'] as const,
  },
] as const

function WorkbenchPreview() {
  const t = useTranslate()
  const levelTagMap = {
    demonstrated: 'lpTermDemonstrated',
    claimed: 'lpTermClaimed',
    notfound: 'lpTermNotFound',
  } as const

  return (
    <div className="panel-cut w-full overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-rule)] bg-[var(--color-paper-2)] px-4 py-3">
        <span className="font-[family-name:var(--font-display)] text-[length:var(--text-sm)] font-medium text-[var(--color-ink)]">
          {t('lpMockWorkspaceTitle')}
        </span>
        <span className="text-[length:var(--text-xs)] text-[var(--color-muted)]">{t('lpF2IntakeExample')}</span>
      </div>

      <div className="divide-y divide-[var(--color-rule)]">
        {MOCK_CANDIDATES.map((candidate) => (
          <div key={candidate.nameKey} className="px-4 py-3">
            <div className="flex items-center justify-between gap-3 border-b border-[var(--color-rule)] pb-2">
              <span className="font-[family-name:var(--font-display)] text-[length:var(--text-sm)] font-medium text-[var(--color-ink)]">
                {t(candidate.nameKey)}
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-[length:var(--text-xs)] text-[var(--color-muted)]">{t('lpMockMatchLabel')} ({t('lpMockSample')})</span>
                <span className="font-[family-name:var(--font-display)] text-[length:var(--text-md)] font-semibold tabular-nums text-[var(--color-accent-deep)]">
                  {candidate.score}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-y-1.5 pt-2 sm:grid-cols-2 sm:gap-x-4">
              {MOCK_CRITERIA.map((criterion, idx) => {
                const level = candidate.levels[idx]
                const credit = candidate.credits[idx]
                return (
                  <div key={criterion.key} className="flex items-center justify-between gap-2 text-[length:var(--text-xs)]">
                    <span className="truncate text-[var(--color-ink-2)]">{t(criterion.key)}</span>
                    <div className="flex shrink-0 items-center gap-2">
                      <StatusPill tone={level}>{t(levelTagMap[level])}</StatusPill>
                      <span className="w-6 text-end font-mono text-[11px] tabular-nums text-[var(--color-muted)]">
                        {credit}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 border-t border-[var(--color-rule)] bg-[var(--color-paper-2)] px-4 py-2.5 text-[length:var(--text-xs)] text-[var(--color-muted)]">
        <span className="tabular-nums">{t('lpTermDemonstrated')} <span className="font-mono">1.0</span></span>
        <span className="tabular-nums">{t('lpTermClaimed')} <span className="font-mono">0.4</span></span>
        <span className="tabular-nums">{t('lpTermNotFound')} <span className="font-mono">0.0</span></span>
      </div>
    </div>
  )
}

export default function Hero({ isAuthenticated = false }: { isAuthenticated?: boolean } = {}) {
  const t = useTranslate()

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-[var(--color-rule)] bg-[var(--color-paper)] py-10 sm:py-12 lg:py-14"
    >
      <div className="cobalt-cell-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />

      <div className="container relative z-10 grid min-h-[min(calc(100svh-4rem),680px)] grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-12">
        <div className="relative z-10 w-full min-w-0">
          <h1 className="max-w-[22ch] font-[family-name:var(--font-display)] text-[length:var(--text-display-s)] font-semibold leading-[1.06] text-[var(--color-ink)] lg:text-[clamp(2.5rem,4.2vw,3.75rem)]">
            {t('heroTitle')}
          </h1>
          <p className="mt-4 max-w-[48ch] text-[length:var(--text-md)] leading-[1.6] text-[var(--color-ink-2)] sm:text-[length:var(--text-lead)]">
            {t('lpHeroSubtitle')}
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            {isAuthenticated ? (
              <MarketingCta href={ROUTES.APP.WORKSPACE}>{t('lpNavDashboard')}</MarketingCta>
            ) : (
              <DemoCta />
            )}
            {isAuthenticated ? (
              <MarketingCta href={ROUTES.MARKETING.PROCESS} variant="secondary">
                {t('lpF1SeeCta')} <ArrowRight size={16} className="rtl:-scale-x-100" aria-hidden="true" />
              </MarketingCta>
            ) : (
              <a href={ROUTES.MARKETING.PROCESS} className="btn-secondary">
                {t('lpFooterHow')} <ArrowRight size={16} className="rtl:-scale-x-100" aria-hidden="true" />
              </a>
            )}
          </div>

          <p className="mt-3 text-[length:var(--text-xs)] text-[var(--color-muted)]">{t('heroNote')}</p>
        </div>

        <div className="relative z-10 w-full min-w-0">
          <WorkbenchPreview />
        </div>
      </div>
    </section>
  )
}