'use client'

import { useState } from 'react'
import { useTranslate } from '@/context/I18nContext'
import { SectionHeader } from '@/shared/ui/section-header'
import { StatusPill } from './mocks'

function IntakePanel() {
  const t = useTranslate()
  const criteria = [
    { key: 'lpF2Criterion1', weight: '30%' },
    { key: 'lpF2Criterion2', weight: '25%' },
    { key: 'lpF2Criterion3', weight: '20%' },
    { key: 'lpF2Criterion4', weight: '15%' },
  ] as const

  return (
    <div className="divide-y divide-[var(--color-graphite-2)]">
      {criteria.map(({ key, weight }) => (
        <div key={key} className="flex items-center justify-between gap-3 px-4 py-3">
          <span className="text-[length:var(--text-sm)] text-[var(--color-graphite-ink)]">{t(key)}</span>
          <span className="font-mono text-[length:var(--text-xs)] tabular-nums text-[var(--color-accent-2)]">{weight}</span>
        </div>
      ))}
      <div className="flex items-center justify-between gap-3 bg-[var(--color-graphite-2)]/50 px-4 py-2.5">
        <span className="font-[family-name:var(--font-display)] text-[length:var(--text-xs)] font-medium text-[var(--color-graphite-muted)]">
          {t('lpTermEvaluationMatrix')}
        </span>
        <StatusPill tone="accent" surface="graphite">{t('lpF2Approved')}</StatusPill>
      </div>
    </div>
  )
}

function ScreeningPanel() {
  const t = useTranslate()
  const candidates = [
    { key: 'lpMockCandidateA', score: '92%', level: 'demonstrated' as const, tag: 'lpTermDemonstrated' },
    { key: 'lpMockCandidateB', score: '78%', level: 'claimed' as const, tag: 'lpTermClaimed' },
    { key: 'lpMockCandidateC', score: '64%', level: 'claimed' as const, tag: 'lpTermClaimed' },
    { key: 'lpMockCandidateD', score: '41%', level: 'notfound' as const, tag: 'lpTermNotFound' },
  ] as const

  return (
    <div className="divide-y divide-[var(--color-graphite-2)]">
      {candidates.map(({ key, score, level, tag }) => (
        <div key={key} className="flex items-center justify-between gap-3 px-4 py-3">
          <span className="text-[length:var(--text-sm)] text-[var(--color-graphite-ink)]">{t(key)}</span>
          <div className="flex items-center gap-3">
            <StatusPill tone={level} surface="graphite">{t(tag)}</StatusPill>
            <span className="w-10 text-end font-mono text-[length:var(--text-xs)] font-medium tabular-nums text-[var(--color-accent-2)]">
              {score}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}

function DecisionPanel() {
  const t = useTranslate()
  return (
    <div className="divide-y divide-[var(--color-graphite-2)]">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <span className="text-[length:var(--text-sm)] text-[var(--color-graphite-ink)]">{t('lpTermDecisionCard')}</span>
        <span className="font-mono text-[length:var(--text-xs)] font-medium tabular-nums text-[var(--color-accent-2)]">
          {t('lpPFMatch', { score: 92 })}
        </span>
      </div>
      <div className="grid grid-cols-2 divide-x rtl:divide-x-reverse divide-[var(--color-graphite-2)]">
        <div className="flex flex-col gap-1 px-4 py-3">
          <span className="text-[length:var(--text-xs)] text-[var(--color-graphite-muted)]">{t('lpTermDemonstrated')}</span>
          <span className="font-[family-name:var(--font-display)] text-[length:var(--text-lg)] font-semibold tabular-nums text-[var(--color-graphite-ink)]">
            4
          </span>
        </div>
        <div className="flex flex-col gap-1 px-4 py-3">
          <span className="text-[length:var(--text-xs)] text-[var(--color-graphite-muted)]">{t('lpTermOpenRisk')}</span>
          <span className="font-[family-name:var(--font-display)] text-[length:var(--text-lg)] font-semibold tabular-nums text-[var(--color-accent-2)]">
            1
          </span>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 bg-[var(--color-graphite-2)]/50 px-4 py-2.5">
        <span className="font-[family-name:var(--font-display)] text-[length:var(--text-xs)] font-medium text-[var(--color-graphite-muted)]">
          {t('lpTermShortlist')}
        </span>
        <span className="font-mono text-[length:var(--text-xs)] text-[var(--color-accent-2)]">{t('lpPFNominate')}</span>
      </div>
    </div>
  )
}

export default function InteractiveTabs() {
  const t = useTranslate()
  const TABS = [
    { id: 'intake', label: t('lpTabIntake'), title: t('lpTabIntake'), description: t('lpTabIntakeDesc'), panel: <IntakePanel /> },
    { id: 'screening', label: t('lpTabScreening'), title: t('lpTabScreening'), description: t('lpTabScreeningDesc'), panel: <ScreeningPanel /> },
    { id: 'decision', label: t('lpTabDecision'), title: t('lpTabDecision'), description: t('lpTabDecisionDesc'), panel: <DecisionPanel /> },
  ]

  const [activeTab, setActiveTab] = useState(0)
  const current = TABS[activeTab]

  return (
    <section
      id="product-demo"
      className="w-full bg-[var(--color-graphite)] py-14 text-[var(--color-graphite-ink)] sm:py-16 lg:py-20"
    >
      <div className="container flex flex-col gap-8">
        <SectionHeader theme="graphite" align="start" title={t('lpTabsProductAreas')} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-8">
          <div className="flex min-w-0 flex-col justify-between gap-6">
            <div
              role="tablist"
              aria-label={t('lpTabsProductAreas')}
              className="inline-flex w-full flex-col gap-1 rounded-[var(--radius-input)] border border-[var(--color-graphite-2)] bg-[var(--color-graphite-2)] p-1 sm:w-fit sm:flex-row"
            >
              {TABS.map((tab, idx) => {
                const isActive = activeTab === idx
                return (
                  <button
                    key={tab.id}
                    id={`tab-${tab.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`panel-${tab.id}`}
                    tabIndex={isActive ? 0 : -1}
                    onKeyDown={(event) => {
                      const isRtl = typeof document !== 'undefined' && document.documentElement.dir === 'rtl'
                      const next =
                        event.key === 'Home'
                          ? 0
                          : event.key === 'End'
                            ? TABS.length - 1
                            : event.key === 'ArrowRight'
                              ? isRtl
                                ? (idx + TABS.length - 1) % TABS.length
                                : (idx + 1) % TABS.length
                              : event.key === 'ArrowLeft'
                                ? isRtl
                                  ? (idx + 1) % TABS.length
                                  : (idx + TABS.length - 1) % TABS.length
                                : null
                      if (next !== null) {
                        event.preventDefault()
                        setActiveTab(next)
                        document.getElementById(`tab-${TABS[next].id}`)?.focus()
                      }
                    }}
                    onClick={() => setActiveTab(idx)}
                    className={`inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-[var(--radius-input)] px-4 py-2 font-[family-name:var(--font-display)] text-[length:var(--text-sm)] font-medium transition-[background-color,color,box-shadow,transform] duration-[var(--dur-micro)] ease-[var(--ease-out)] ${
                      isActive
                        ? 'border border-[var(--color-accent-edge)] bg-[var(--color-accent)] text-[var(--color-accent-ink)] shadow-[var(--shadow-key-accent)]'
                        : 'border border-transparent text-[var(--color-graphite-muted)] hover:bg-[var(--color-graphite)] hover:text-[var(--color-graphite-ink)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>

            <div
              id={`panel-${current.id}`}
              role="tabpanel"
              aria-labelledby={`tab-${current.id}`}
              className="flex flex-col gap-3"
            >
              <h3 className="font-[family-name:var(--font-display)] text-[length:var(--text-xl)] font-semibold leading-[1.15] text-[var(--color-graphite-ink)] sm:text-[length:var(--text-2xl)]">
                {current.title}
              </h3>
              <p className="max-w-[42ch] text-[length:var(--text-sm)] leading-[1.65] text-[var(--color-graphite-muted)]">
                {current.description}
              </p>
            </div>
          </div>

          <div className="min-w-0 overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-graphite-2)] bg-[var(--color-graphite-2)]/30">
            {current.panel}
          </div>
        </div>
      </div>
    </section>
  )
}