'use client'

import { useState } from 'react'
import { useTranslate } from '@/context/I18nContext'
import { ROUTES } from '@/shared/routes'
import { MarketingCta } from './MarketingCta'
import { StatusPill } from './mocks'

function IntakePanel() {
  const t = useTranslate()
  return (
    <div className="rounded-2xl border border-slate-structure bg-cosmic-card p-4">
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-semibold text-white">{t('lpTermEvaluationMatrix')}</span>
        <StatusPill tone="primary">{t('lpF2Approved')}</StatusPill>
      </div>
      <div className="mt-3 space-y-2">
        {[t('lpF2Criterion1'), t('lpF2Criterion2'), t('lpF2Criterion3'), t('lpF2Criterion4')].map((label, idx) => (
          <div key={idx} className="flex items-center justify-between rounded-lg bg-cosmic-raised px-3 py-2">
            <span className="text-[11.5px] text-stage-muted">{label}</span>
            <span className="text-[11px] font-semibold text-purple-focus">{[30, 25, 20, 15][idx]}%</span>
          </div>
        ))}
      </div>
      <div className="mt-3 rounded-lg border border-white/10 bg-cosmic-raised p-3">
        <div className="text-[10px] uppercase tracking-wide text-stage-subtle">{t('lpTermCriterion')}</div>
        <div className="mt-1 h-2 w-3/4 rounded-full bg-white/10" />
        <div className="mt-1.5 h-2 w-1/2 rounded-full bg-white/10" />
      </div>
    </div>
  )
}

function ScreeningPanel() {
  const t = useTranslate()
  return (
    <div className="rounded-2xl border border-slate-structure bg-cosmic-card p-4">
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-semibold text-white">{t('lpTermBlindScreening')}</span>
        <StatusPill tone="primary">{t('lpMockMatchLabel')}</StatusPill>
      </div>
      <div className="mt-3 space-y-2">
        {[t('lpMockCandidateA'), t('lpMockCandidateB'), t('lpMockCandidateC'), t('lpMockCandidateD')].map((name, idx) => (
          <div key={name} className="flex items-center justify-between rounded-lg bg-cosmic-raised px-3 py-2">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/20 text-[10px] font-semibold text-white">{name.charAt(0)}</span>
              <span className="text-[11.5px] text-stage-muted">{name}</span>
            </div>
            <div className="flex items-center gap-2">
              <StatusPill tone={idx === 0 ? 'demonstrated' : idx === 1 ? 'claimed' : 'notfound'}>
                {idx === 0 ? t('lpTermDemonstrated') : idx === 1 ? t('lpTermClaimed') : t('lpTermNotFound')}
              </StatusPill>
              <span className="text-[11.5px] font-semibold text-white">{[92, 78, 64, 41][idx]}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function DecisionPanel() {
  const t = useTranslate()
  return (
    <div className="rounded-2xl border border-slate-structure bg-cosmic-card p-4">
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-semibold text-white">{t('lpTermDecisionCard')}</span>
        <StatusPill tone="demonstrated">{t('lpPFMatch', { score: 92 })}</StatusPill>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="rounded-lg bg-cosmic-raised p-3">
          <div className="text-[10px] uppercase tracking-wide text-stage-subtle">{t('lpTermDemonstrated')}</div>
          <div className="mt-1 text-lg font-semibold text-white">6</div>
        </div>
        <div className="rounded-lg bg-cosmic-raised p-3">
          <div className="text-[10px] uppercase tracking-wide text-stage-subtle">{t('lpTermOpenRisk')}</div>
          <div className="mt-1 text-lg font-semibold text-rose-300">1</div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between rounded-lg bg-cosmic-raised px-3 py-2">
        <span className="text-[11.5px] text-stage-muted">{t('lpTermShortlist')}</span>
        <StatusPill tone="primary">{t('lpPFNominate')}</StatusPill>
      </div>
      <div className="mt-3 rounded-lg bg-primary px-3 py-2 text-center text-[11.5px] font-semibold text-white">{t('lpPFShare')}</div>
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
    <section id="product-demo" className="relative w-full bg-transparent px-5 pb-20 md:px-8">
      <div className="mx-auto max-w-[1501px]">
        <div className="interactive-tabs-bg relative overflow-hidden rounded-[20.65px] pb-10 ps-4 pe-0 pt-10 sm:ps-6 lg:grid lg:grid-cols-[minmax(0,560fr)_minmax(0,766fr)] lg:gap-x-[min(0.8334vw,16px)] lg:rounded-[40px] lg:pb-[min(5.2084vw,100px)] lg:ps-[7%] lg:pe-0 lg:pt-[min(6.25vw,120px)]">
          <div className="relative flex min-w-0 flex-col justify-between pe-4 sm:pe-6 lg:pe-0">
            <div role="tablist" aria-label={t('lpTabsProductAreas')} className="flex w-fit max-w-full flex-wrap items-center gap-1 rounded-3xl border border-slate-structure/40 bg-cosmic-canvas p-1 shadow-[0_15px_50px_rgba(100,55,252,.2)] lg:flex-wrap lg:gap-[min(.52vw,10px)] lg:p-[min(.3125vw,6px)]">
              {TABS.map((tab, idx) => {
                const isActive = activeTab === idx
                return (
                  <button
                    key={tab.id}
                    id={`tab-${tab.id}`}
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`panel-${tab.id}`}
                    tabIndex={isActive ? 0 : -1}
                    onKeyDown={(event) => {
                      const next = event.key === 'ArrowRight' ? (idx + 1) % TABS.length : event.key === 'ArrowLeft' ? (idx + TABS.length - 1) % TABS.length : event.key === 'Home' ? 0 : event.key === 'End' ? TABS.length - 1 : null
                      if (next !== null) { event.preventDefault(); setActiveTab(next); document.getElementById(`tab-${TABS[next].id}`)?.focus() }
                    }}
                    onClick={() => setActiveTab(idx)}
                    className={`flex min-h-11 items-center justify-center whitespace-nowrap rounded-full border border-slate-structure/40 px-3 text-xs font-medium leading-[1.2] text-white transition-colors lg:min-h-[max(44px,min(2.9167vw,56px))] lg:px-[min(1.25vw,24px)] lg:text-[clamp(12px,.9375vw,18px)] ${
                      isActive ? 'bg-cosmic-active' : 'bg-cosmic-raised hover:bg-cosmic-raised/80'
                    }`}
                  >
                    <span>{tab.label}</span>
                  </button>
                )
              })}
            </div>

            <div id={`panel-${current.id}`} role="tabpanel" aria-labelledby={`tab-${current.id}`} className="mt-10 lg:mt-12">
              <h3 className="mb-4 text-[32px] font-medium leading-[1.3] tracking-normal text-white lg:mb-[min(.8334vw,16px)] lg:text-[clamp(44px,4.1667vw,80px)]">
                {current.title}
              </h3>
              <p className="mb-6 text-[15px] leading-[1.4545] text-stage-muted lg:mb-[min(1.25vw,24px)] lg:text-[clamp(13px,1vw,19.2px)]">
                {current.description}
              </p>
              <MarketingCta
                href={ROUTES.MARKETING.PROCESS}
                size="default"
                className="lg:h-[min(3.75vw,72px)] lg:w-[min(13.75vw,264px)] lg:text-[clamp(12px,.9375vw,18px)]"
              >
                {t('lpF1SeeCta')}
              </MarketingCta>
            </div>
          </div>

          <div className="mt-[31px] w-full lg:mt-0 lg:h-full lg:min-h-[min(38.3334vw,736px)]">
            <div className="flex h-full items-center justify-center rounded-s-xl border border-slate-structure bg-cosmic-raised/40 p-4">
              <div className="w-full max-w-[420px]">{current.panel}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}