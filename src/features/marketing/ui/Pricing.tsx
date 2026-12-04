'use client'

import { Link } from '@/shared/i18n'
import { useTranslate } from '@/context/I18nContext'
import { useState } from 'react'
import { ROUTES } from '@/shared/routes'
import { SectionHeader } from '@/shared/ui/section-header'

export default function Pricing() {
  const t = useTranslate()
  const [isYearly, setIsYearly] = useState(false)

  const planConfigs = [
    {
      key: 'team',
      name: t('lpPlanTeam'),
      price: isYearly ? t('lpPlanTeamYearly') : t('lpPlanTeamMonthly'),
      jobs: t('lpPlanTeamJobs'),
      workspaces: t('lpPlanTeamWorkspaces'),
      capabilities: t('lpPlanTeamCapabilities'),
      availability: t('lpPlanTeamAvailability'),
      featured: false,
    },
    {
      key: 'scale',
      name: t('lpPlanScale'),
      price: isYearly ? t('lpPlanScaleYearly') : t('lpPlanScaleMonthly'),
      jobs: t('lpPlanScaleJobs'),
      workspaces: t('lpPlanScaleWorkspaces'),
      capabilities: t('lpPlanScaleCapabilities'),
      availability: t('lpPlanScaleAvailability'),
      featured: true,
    },
    {
      key: 'enterprise',
      name: t('lpPlanEnterprise'),
      price: isYearly ? t('lpPlanEnterpriseYearly') : t('lpPlanEnterpriseMonthly'),
      jobs: t('lpPlanEnterpriseJobs'),
      workspaces: t('lpPlanEnterpriseWorkspaces'),
      capabilities: t('lpPlanEnterpriseCapabilities'),
      availability: t('lpPlanEnterpriseAvailability'),
      featured: false,
    },
  ] as const

  const rows = [
    { label: t('lpPricingPrice'), getValue: (p: (typeof planConfigs)[number]) => `${p.price} ${t('lpPricingCurrency')} ${t('lpPricingPerMonth')}` },
    { label: t('lpPricingUsage'), getValue: (p: (typeof planConfigs)[number]) => p.jobs },
    { label: t('lpPricingWorkspaces'), getValue: (p: (typeof planConfigs)[number]) => p.workspaces },
    { label: t('lpPricingCapabilities'), getValue: (p: (typeof planConfigs)[number]) => p.capabilities },
    { label: t('lpPricingAvailability'), getValue: (p: (typeof planConfigs)[number]) => p.availability },
  ] as const

  return (
    <section id="pricing" className="relative w-full overflow-hidden bg-transparent px-4 pb-0 pt-24 text-white sm:px-6 sm:pt-28 lg:px-8">
      <div className="mx-auto max-w-[1506.5px]">
        <SectionHeader
          theme="cosmic"
          className="mb-8 max-w-4xl sm:mb-10"
          title={<>{t('lpPricingTitle1')}<br />{t('lpPricingTitle2')}</>}
          description={t('lpPricingDesc')}
        >
          <div className="mx-auto mt-8 flex w-fit max-w-full flex-wrap justify-center items-center gap-2 rounded-xl bg-purple-accent/40 px-5 py-3 text-sm sm:mt-9 sm:gap-4 sm:px-7 sm:py-3.5">
            <button type="button" onClick={() => setIsYearly(false)} className={`min-h-11 transition ${!isYearly ? 'text-white' : 'text-white/55'}`}>{t('lpPricingMonthly')}</button>
            <button
              type="button"
              role="switch"
              aria-checked={isYearly}
              aria-label={t('lpPricingToggle')}
              onClick={() => setIsYearly((value) => !value)}
              className={`relative h-11 w-14 shrink-0 rounded-full border border-white/10 transition ${isYearly ? 'bg-primary' : 'bg-cosmic-active'}`}
            >
              <span className={`absolute top-2.5 h-6 w-6 rounded-full bg-white shadow transition-all ${isYearly ? 'left-7' : 'left-1'}`} />
            </button>
            <button type="button" onClick={() => setIsYearly(true)} className={`min-h-11 transition ${isYearly ? 'text-white' : 'text-white/55'}`}>{t('lpPricingYearly')}</button>
          </div>
        </SectionHeader>

        <div className="overflow-hidden rounded-[28px] border border-white/[.06] bg-cosmic-card p-4 shadow-2xl sm:p-7">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            <div className="flex min-h-44 flex-col justify-between gap-4 rounded-2xl bg-cosmic-raised px-5 py-6 sm:px-6">
              <div>
                <span className="inline-flex rounded-full border border-purple-focus/40 bg-primary/20 px-3 py-1 text-xs font-semibold text-purple-focus">
                  {t('lpPricingInviteBadge')}
                </span>
                <div className="mt-3 text-xl font-semibold text-white">{t('lpPricingInviteTitle')}</div>
                <p className="mt-2 text-sm leading-relaxed text-white/75">{t('lpPricingInviteDesc')}</p>
              </div>
              <Link
                href={ROUTES.APP.SIGNUP}
                className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                <span>{t('lpPricingRedeem')}</span>
                <span aria-hidden="true" className="rtl:-scale-x-100">→</span>
              </Link>
            </div>
            {planConfigs.map((plan) => (
              <div key={plan.key} className={`relative flex min-h-44 flex-col items-center justify-center rounded-2xl px-6 py-5 text-center ${plan.featured ? 'mt-7 bg-gradient-to-br from-primary to-purple-accent shadow-[0_20px_50px_rgba(100,55,252,.28)] xl:mt-0' : 'bg-cosmic-card border border-white/[.06]'}`}>
                {plan.featured && <span className="absolute -top-7 left-1/2 w-[82%] -translate-x-1/2 rounded-t-xl bg-white py-1.5 text-sm font-bold text-cosmic-canvas">{t('lpPricingProposed')}</span>}
                <div className="text-lg font-semibold uppercase tracking-wide">{plan.name}</div>
                <div className="mt-1 text-sm text-white/60">{isYearly ? t('lpPricingAnnual') : t('lpPricingMonthlyWord')}</div>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="text-5xl font-semibold leading-none">{plan.price}</span>
                  <span className="text-base font-medium text-white/80">{t('lpPricingCurrency')}</span>
                  <span className="text-sm text-white/60">{t('lpPricingPerMonth')}</span>
                </div>
                <div className="mt-2 text-sm font-medium text-white/85">{plan.jobs}</div>
              </div>
            ))}
          </div>

          <div role="region" aria-label={t('lpPricingPlans')} tabIndex={0} className="mt-5 overflow-x-auto overscroll-x-contain rounded-xl focus-visible:outline-2 focus-visible:outline-purple-focus">
            <table id="pricing-comparison" aria-label={t('lpPricingPlans')} className="w-full min-w-[760px] border-collapse text-[15.9px] leading-[20.67px]">
              <thead className="sr-only">
                <tr><th scope="col">{t('lpPricingPlans')}</th>{planConfigs.map((plan) => <th key={plan.key} scope="col">{plan.name}</th>)}</tr>
              </thead>
              <tbody>
                {rows.map((row, rowIndex) => (
                  <tr key={row.label} className={rowIndex % 2 ? 'bg-cosmic-raised' : 'bg-cosmic-card'}>
                    <th scope="row" className="w-1/4 px-8 py-4 text-start font-medium"><span>{row.label}</span></th>
                    {planConfigs.map((plan) => (
                      <td key={plan.key} className="w-1/4 px-6 py-3 text-center text-white/85"><span>{row.getValue(plan)}</span></td>
                    ))}
                  </tr>
                ))}
                <tr className="bg-cosmic-raised">
                  <td />
                  {planConfigs.map((plan) => (
                    <td key={plan.key} className="px-6 py-5 text-center">
                      <Link href={ROUTES.MARKETING.DEMO} className={`inline-flex rounded-full px-8 py-3 font-semibold transition hover:-translate-y-0.5 ${plan.featured ? 'bg-primary shadow-[0_10px_30px_rgba(100,55,252,.3)]' : 'bg-purple-accent'}`}>
                        {t('lpPricingExplore')}
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-center text-sm text-white/70">{t('lpPricingTopUp')}</p>
        </div>
      </div>
    </section>
  )
}