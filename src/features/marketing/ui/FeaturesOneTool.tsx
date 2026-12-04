import { useTranslate } from '@/context/I18nContext'
import { ROUTES } from '@/shared/routes'
import { ScanLine, ClipboardList, ShieldCheck, FileText, Compass } from 'lucide-react'
import { MarketingCard, MarketingCardHeader, MarketingCardTitle, MarketingCardDescription } from './MarketingCard'
import { MarketingCta } from './MarketingCta'
import { SectionHeader } from '@/shared/ui/section-header'
import { StatusPill } from './mocks'

function Tick({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={className} aria-hidden="true">
      <circle cx="6" cy="6" r="6" fill="currentColor" />
      <path d="M3.55 6.05 5.05 7.55 8.4 4.2" fill="none" stroke="white" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const bars = [95, 32, 64, 111, 51, 80, 127, 95]

export default function FeaturesOneTool() {
  const t = useTranslate()

  const stats = [
    { label: t('lpF1StatCandidates'), value: t('lpF1StatCandidatesVal'), icon: ScanLine, colorClass: 'text-primary' },
    { label: t('lpF1StatReview'), value: t('lpF1StatReviewVal'), icon: ClipboardList, colorClass: 'text-slate-structure' },
    { label: t('lpF1StatShortlisted'), value: t('lpF1StatShortlistedVal'), icon: ShieldCheck, colorClass: 'text-slate-structure' },
    { label: t('lpF1StatCriteria'), value: t('lpF1StatCriteriaVal'), icon: FileText, colorClass: 'text-primary' },
  ]

  const steps = [
    { step: '01', label: t('lpF1Step1'), active: false, last: false },
    { step: '02', label: t('lpF1Step2'), active: false, last: false },
    { step: '03', label: t('lpF1Step3'), active: false, last: false },
    { step: '04', label: t('lpF1Step4'), active: true, last: false },
    { step: '05', label: t('lpF1Step5'), active: false, last: true },
  ]

  return (
    <section id="features" className="w-full px-4 pb-20 pt-[clamp(4rem,8vw,9.9375rem)] text-cosmic-canvas sm:px-6">
      <div className="mx-auto w-full max-w-[1192.5px]">
        <SectionHeader
          theme="lavender"
          className="mb-[clamp(2.5rem,5vw,6rem)] max-w-[588px]"
          title={<>{t('lpF1Title1')}<br />{t('lpF1Title2')}</>}
          description={t('lpF1Desc')}
        />

        <div className="grid grid-cols-1 gap-x-7 gap-y-12 md:grid-cols-2 xl:grid-cols-4">
          {/* Card 1: Intake steps */}
          <MarketingCard className="justify-between pt-6 pb-0 pl-5 pr-2.5 md:col-span-2 xl:col-span-2 xl:min-h-[363px]">
            <div className="flex w-full flex-col items-start justify-between min-[500px]:flex-row">
              <div className="w-full shrink-0 pb-8 min-[500px]:w-[50%]">
                <div className="space-y-[7px]">
                  {steps.map((item) => (
                    <div
                      key={item.step}
                      className={`flex min-h-8 items-center justify-between rounded-lg border-[0.5px] border-white pe-2 transition-transform hover:scale-[1.02] ${
                        item.active ? 'text-white bg-gradient-to-r from-primary to-primary/60' : 'text-slate-structure bg-white/70'
                      } ${item.last ? 'opacity-60' : ''}`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="h-[19px] w-[5px] rounded-r-[3px] bg-white" />
                        <span className="text-[12px] font-semibold leading-none">{item.label}</span>
                      </span>
                      <span className={`flex h-[21px] w-[65px] items-center justify-center gap-1 rounded-full px-2 ${item.active ? 'bg-primary' : 'bg-white'}`}>
                        <span className="text-[8px] font-semibold leading-none">{item.step}</span>
                        <Tick className={`h-3 w-3 ${item.last ? 'text-lavender-tint' : 'text-primary'}`} />
                      </span>
                    </div>
                  ))}
                </div>

                <MarketingCardHeader className="mt-4 ps-4">
                  <MarketingCardTitle>{t('lpF1PlanTitle')}</MarketingCardTitle>
                  <MarketingCardDescription>{t('lpF1PlanDesc')}</MarketingCardDescription>
                </MarketingCardHeader>
              </div>

              <div className="flex w-full flex-1 justify-center min-[500px]:w-auto min-[500px]:justify-end">
                <div className="w-[180px] max-w-full rounded-[26px] border-[0.5px] border-white bg-gradient-to-b from-[#f5f7fe] to-[#eceffe] p-3 min-[500px]:-mt-8">
                  <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-slate-300/60" />
                  <div className="space-y-2">
                    <div className="rounded-lg bg-white p-2 shadow-sm">
                      <div className="text-[9px] font-semibold text-slate-structure">{t('lpF1PhoneRole')}</div>
                      <div className="mt-1 h-1.5 w-full rounded-full bg-lavender-tint" />
                      <div className="mt-1 h-1.5 w-2/3 rounded-full bg-lavender-tint" />
                    </div>
                    <div className="rounded-lg bg-primary p-2 text-center text-[9px] font-semibold text-white shadow-sm">{t('lpF1PhoneGenerate')}</div>
                    <div className="rounded-lg bg-white p-2 shadow-sm">
                      <StatusPill tone="demonstrated">{t('lpTermDemonstrated')}</StatusPill>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </MarketingCard>

          {/* Card 2: JD editor */}
          <MarketingCard className="p-[22px_20px_32px] xl:col-span-1 xl:min-h-[363px]">
            <div className="flex flex-col items-center">
              <div className="h-[9px] w-[191px] rounded-t-xl border-[0.5px] border-white bg-stage-muted/40" />
              <div className="w-full overflow-hidden rounded-xl border border-white">
                <div className="flex h-12 items-center justify-between border-b-[0.5px] border-white bg-white/40 px-4">
                  <span className="text-[12px] font-semibold leading-none text-slate-structure">{t('lpF1JdTitle')}</span>
                  <FileText className="h-[18px] w-4 text-primary" aria-hidden="true" />
                </div>
                <div className="px-4 pb-4">
                  <div className="h-[19px]" />
                  <div className="min-h-11 w-full rounded-lg border-[0.5px] border-white bg-white ps-4 py-2.5 text-[12px] leading-[1.4] text-slate-structure">
                    {t('lpF1JdPlaceholder')}
                  </div>
                  <div className="h-4" />
                  <div className="flex min-h-11 flex-wrap items-center gap-2 rounded-lg border-[0.5px] border-white bg-white px-4 py-2 text-[12px] text-stage-muted">
                    <span className="font-semibold text-cosmic-canvas">{t('lpF1JdMeta')}</span>
                    <StatusPill tone="primary">{t('lpTermCriterion')}: 8</StatusPill>
                  </div>
                </div>
              </div>
            </div>

            <MarketingCardHeader className="mt-4 ps-4">
              <MarketingCardTitle>{t('lpF1JdCardTitle')}</MarketingCardTitle>
              <MarketingCardDescription>{t('lpF1JdCardDesc')}</MarketingCardDescription>
            </MarketingCardHeader>
          </MarketingCard>

          {/* Card 3: Workspace context */}
          <MarketingCard className="overflow-hidden p-[22px_19px_32px] xl:col-span-1 xl:min-h-[363px]">
            <span aria-hidden className="pointer-events-none absolute left-0 top-0 w-[320px] text-7xl text-primary/5">Baseerah</span>
            <div className="relative overflow-hidden rounded-xl border border-white">
              <div className="h-[135px] overflow-hidden bg-gradient-to-b from-[#f5f7fe] to-[#eceffe] px-5">
                <div className="grid grid-cols-4 gap-x-0.5 gap-y-3.5 pt-5">
                  {Array.from({ length: 8 }).map((_, idx) => (
                    <div key={idx} className="flex h-9 w-9 items-center justify-center rounded-lg bg-white p-2 shadow-sm transition-transform hover:scale-105">
                      <span className="h-2 w-2 rounded-full bg-primary/70" />
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex h-12 items-center justify-between border-t-[0.5px] border-white bg-white/40 px-4">
                <span className="text-[12px] font-semibold leading-none text-slate-structure">{t('lpF1WorkspaceBrain')}</span>
                <Compass className="h-[22px] w-[22px] text-slate-structure" />
              </div>
            </div>

            <MarketingCardHeader className="mt-4 ps-4">
              <MarketingCardTitle>{t('lpF1RememberTitle')}</MarketingCardTitle>
              <MarketingCardDescription>{t('lpF1RememberDesc')}</MarketingCardDescription>
            </MarketingCardHeader>
          </MarketingCard>

          {/* Card 4: Approve / stats */}
          <MarketingCard className="p-[22px_20px_32px] xl:col-span-1 xl:min-h-[363px]">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="col-span-2 flex h-12 items-center justify-between rounded-xl bg-white px-4">
                <span className="text-[12px] font-semibold leading-none text-slate-structure">{t('lpF1ReviewLabel')}</span>
                <img src="/brand/baseerah-logo.svg" alt="" className="h-8 w-8" />
              </div>
              {stats.map((stat, idx) => {
                const Icon = stat.icon
                return (
                  <div key={idx} className="h-[60px] rounded-xl border-[0.5px] border-white bg-white/40 px-3.5 py-3">
                    <span className="block text-[10px] font-semibold leading-none text-stage-subtle">{stat.label}</span>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-[12px] font-semibold leading-none text-slate-structure">{stat.value}</span>
                      <Icon className={`h-3.5 w-3.5 ${stat.colorClass}`} />
                    </div>
                  </div>
                )
              })}
            </div>

            <MarketingCardHeader className="mt-4 ps-4">
              <MarketingCardTitle>{t('lpF1ApproveTitle')}</MarketingCardTitle>
              <MarketingCardDescription>{t('lpF1ApproveDesc')}</MarketingCardDescription>
            </MarketingCardHeader>
          </MarketingCard>

          {/* Card 5: Understand / distribution */}
          <MarketingCard className="p-[22px_0px_32px] xl:col-span-1 xl:min-h-[363px]">
            <div className="relative h-[191px] w-full overflow-hidden">
              <div className="absolute bottom-0 left-0 right-0 flex h-[127px] items-end justify-between px-4">
                {bars.map((h, idx) => (
                  <div key={idx} style={{ height: `${h}px` }} className="w-[14px] rounded-[4px] bg-gradient-to-t from-transparent to-white" />
                ))}
              </div>
            </div>
            <MarketingCardHeader className="mt-4 ps-6 pe-5">
              <MarketingCardTitle>{t('lpF1UnderstandTitle')}</MarketingCardTitle>
              <MarketingCardDescription>{t('lpF1UnderstandDesc')}</MarketingCardDescription>
            </MarketingCardHeader>
          </MarketingCard>

          {/* Card 6: See the bigger picture */}
          <MarketingCard theme="trial" className="justify-between p-[39px_20px_32px] md:col-span-2 xl:col-span-2 xl:min-h-[363px]">
            <div className="ps-4">
              <h3 className="text-[32px] font-semibold leading-[1.4] text-white">{t('lpF1SeeTitle')}</h3>
              <p className="mt-2 text-[16px] leading-[1.5] tracking-[-0.02em] text-white">{t('lpF1SeeDesc')}</p>
            </div>
            <MarketingCta href={ROUTES.MARKETING.PROCESS} size="wide" className="mt-8">
              {t('lpF1SeeCta')}
            </MarketingCta>
          </MarketingCard>
        </div>
      </div>
    </section>
  )
}