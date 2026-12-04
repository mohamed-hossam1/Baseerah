import { Link } from '@/shared/i18n'
import { useTranslate } from '@/context/I18nContext'
import { ROUTES } from '@/shared/routes'
import { MarketingCard, MarketingCardTitle, MarketingCardDescription } from './MarketingCard'
import { SectionHeader } from '@/shared/ui/section-header'
import { StatusPill } from './mocks'

export default function FeaturesInstantAds() {
  const t = useTranslate()
  const CRITERIA = [
    { name: t('lpF2Criterion1'), weight: '30%' },
    { name: t('lpF2Criterion2'), weight: '25%' },
    { name: t('lpF2Criterion3'), weight: '20%' },
    { name: t('lpF2Criterion4'), weight: '15%' },
  ]

  return (
    <section className="relative w-full bg-transparent px-[clamp(16px,3.125vw,59.625px)] py-20 text-cosmic-canvas">
      <SectionHeader
        theme="lavender"
        eyebrow={t('lpF2Eyebrow')}
        title={<>{t('lpF2Title1')}<br />{t('lpF2Title2')}</>}
        description={t('lpF2Desc')}
      />

      <div className="mx-auto mt-12 grid max-w-[1193px] grid-cols-1 gap-7 pt-12 lg:grid-cols-2">
        {/* Card 1: Listening consultant */}
        <MarketingCard className="overflow-hidden p-6 transition-shadow hover:shadow-md sm:p-8 lg:col-span-2 lg:flex-row lg:items-center lg:gap-10 lg:p-10 xl:gap-12 xl:p-12">
          <div className="flex min-w-0 flex-col items-start text-start lg:w-[44%] lg:shrink-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/90 px-3.5 py-1.5 text-xs shadow-sm">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
              <span className="font-medium text-slate-structure">{t('lpF2DesignedFor')}</span>
              <span className="font-semibold text-cosmic-canvas">{t('lpF2YourTeam')}</span>
            </div>

            <MarketingCardTitle className="mt-5">{t('lpF2ListenTitle')}</MarketingCardTitle>
            <MarketingCardDescription className="mt-3 max-w-[460px] leading-[1.65]">{t('lpF2ListenDesc')}</MarketingCardDescription>

            <p className="mt-5 inline-flex items-center gap-2 border-t border-slate-structure/15 pt-3.5 text-xs font-medium text-slate-structure/80">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-slate-structure/45" aria-hidden="true" />
              <span>{t('lpF2Illustrative')}</span>
            </p>
          </div>

          <div className="mt-8 w-full min-w-0 lg:mt-0 lg:flex-1">
            <div className="overflow-hidden rounded-2xl border border-white/90 bg-white/50 p-1.5 shadow-[0_18px_45px_rgba(23,25,38,0.08)] sm:p-2">
              <div className="rounded-xl border border-white/80 bg-white p-3">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <img src="/brand/baseerah-logo.png" alt="" className="h-5 w-auto" />
                  <span className="text-[11px] font-semibold text-slate-structure">{t('lpF2ChatTitle')}</span>
                </div>
                <div className="mt-3 space-y-2">
                  <div className="max-w-[80%] rounded-2xl rounded-ss-sm bg-primary/10 px-3 py-2 text-[11.5px] leading-snug text-cosmic-canvas">
                    {t('lpF2ChatUser')}
                  </div>
                  <div className="ms-auto max-w-[85%] rounded-2xl rounded-se-sm bg-cosmic-card px-3 py-2 text-[11.5px] leading-snug text-stage-muted">
                    {t('lpF2ChatAssistant')}
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <div className="h-7 flex-1 rounded-full border border-slate-200 bg-white" />
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-white">
                      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 rtl:-scale-x-100" fill="currentColor" aria-hidden="true"><path d="M2.5 21 21 12 2.5 3 2.5 10l13 2-13 2z" /></svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </MarketingCard>

        {/* Card 2: Evaluation Matrix */}
        <MarketingCard className="w-full overflow-hidden pb-12">
          <div className="flex shrink-0 flex-col pt-12 lg:min-h-[396px]">
            <div className="px-4 sm:px-8">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-5 py-4">
                <span className="text-[14px] font-semibold text-slate-structure">{t('lpF2IntakeExample')}</span>
                <span className="text-[14px] font-semibold text-primary">{t('lpF2DraftReady')}</span>
              </div>
              <div className="mb-5 mt-3 grid grid-cols-1 gap-3 min-[400px]:grid-cols-2">
                {CRITERIA.map((criterion, idx) => (
                  <div key={idx} className="scroll-reveal flex items-center justify-between rounded-xl bg-white/40 px-5 py-4" style={{ transitionDelay: `${idx * 60}ms` }}>
                    <span className="text-[14px] font-semibold text-slate-structure">{criterion.name}</span>
                    <span className="text-[12px] font-semibold text-primary">{criterion.weight}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 px-4 sm:px-8">
              <div className="rounded-xl border border-white bg-gradient-to-b from-[#f5f7fe] to-[#eceffe] p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-stage-subtle">{t('lpTermEvaluationMatrix')}</span>
                  <StatusPill tone="primary">{t('lpF2Approved')}</StatusPill>
                </div>
                <div className="space-y-1.5">
                  {CRITERIA.slice(0, 3).map((criterion, idx) => (
                    <div key={idx} className="h-2 rounded-full bg-white" style={{ width: `${90 - idx * 12}%` }} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 w-full px-8 text-center">
            <MarketingCardTitle>{t('lpF2MatrixTitle')}</MarketingCardTitle>
            <MarketingCardDescription className="mt-2">{t('lpF2MatrixDesc')}</MarketingCardDescription>
          </div>
        </MarketingCard>

        {/* Card 3: Blind Screening / approval first */}
        <MarketingCard className="w-full items-center overflow-hidden px-5 pb-12">
          <div className="flex w-full shrink-0 flex-col items-center lg:min-h-[396px] [&>svg]:shrink-0 [&>div]:shrink-0">
            <div className="-mt-12 flex h-[109px] w-full max-w-[473px] shrink-0 items-center justify-between gap-2 px-2">
              {['A', 'B', 'C', 'D'].map((label, idx) => (
                <div key={label} className="flex flex-col items-center gap-1">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white bg-white text-sm font-semibold text-slate-structure shadow-sm">{label}</span>
                  <StatusPill tone={idx === 0 ? 'demonstrated' : idx === 1 ? 'claimed' : 'notfound'}>
                    {idx === 0 ? t('lpTermDemonstrated') : idx === 1 ? t('lpTermClaimed') : t('lpTermNotFound')}
                  </StatusPill>
                </div>
              ))}
            </div>

            <svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 367.596 41" className="h-[41px] w-[364px] max-w-full overflow-hidden">
              <g transform="translate(-1083.203 -3274)">
                <path d="M174.1,31h0V20.5a7.5,7.5,0,0,0-7.5-7.5H8A7.5,7.5,0,0,1,.5,5.5V-10" transform="translate(1083.203 3284)" fill="none" stroke="white" strokeWidth="1" />
                <path d="M.5,31h0V20.5A7.5,7.5,0,0,1,8,13H166.6a7.5,7.5,0,0,0,7.5-7.5V-10" transform="translate(1276.203 3284)" fill="none" stroke="white" strokeWidth="1" />
                <path d="M55.1,31h0V14.5A7.5,7.5,0,0,0,47.6,7H6A7.5,7.5,0,0,1-1.5-.5V-10" transform="translate(1208.203 3284)" fill="none" stroke="white" strokeWidth="1" />
                <path d="M.5,31h0V14.5A7.5,7.5,0,0,1,8,7H49.6A7.5,7.5,0,0,0,57.1-.5V-10" transform="translate(1270.203 3284)" fill="none" stroke="white" strokeWidth="1" />
              </g>
              <g transform="translate(-1083.203 -3274)">
                <path d="M174.1,31h0V20.5a7.5,7.5,0,0,0-7.5-7.5H8A7.5,7.5,0,0,1,.5,5.5V-10" transform="translate(1083.203 3284)" fill="none" stroke="currentColor" strokeWidth="1" pathLength={100} strokeDasharray="4 100" className="connector-travel text-primary" />
                <path d="M.5,31h0V20.5A7.5,7.5,0,0,1,8,13H166.6a7.5,7.5,0,0,0,7.5-7.5V-10" transform="translate(1276.203 3284)" fill="none" stroke="currentColor" strokeWidth="1" pathLength={100} strokeDasharray="4 100" className="connector-travel text-primary" style={{ animationDelay: '0.4s' }} />
                <path d="M55.1,31h0V14.5A7.5,7.5,0,0,0,47.6,7H6A7.5,7.5,0,0,1-1.5-.5V-10" transform="translate(1208.203 3284)" fill="none" stroke="currentColor" strokeWidth="1" pathLength={100} strokeDasharray="4 100" className="connector-travel text-primary" style={{ animationDelay: '0.8s' }} />
                <path d="M.5,31h0V14.5A7.5,7.5,0,0,1,8,7H49.6A7.5,7.5,0,0,0,57.1-.5V-10" transform="translate(1270.203 3284)" fill="none" stroke="currentColor" strokeWidth="1" pathLength={100} strokeDasharray="4 100" className="connector-travel text-primary" style={{ animationDelay: '1.2s' }} />
              </g>
            </svg>

            <div className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-xl p-px">
              <div className="flex h-full w-full items-center justify-center rounded-xl bg-white">
                <svg xmlns="http://www.w3.org/2000/svg" width="1.7em" height="1.7em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="text-primary">
                  <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </div>
            </div>

            <svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 468.596 41" className="h-[41px] w-[464px] max-w-full overflow-hidden">
              <g transform="translate(51)">
                <path d="M.5-10h0V.5A7.5,7.5,0,0,0,8,8H212.6a7.5,7.5,0,0,1,7.5,7.5V31" transform="translate(197 10)" fill="none" stroke="white" strokeWidth="1" />
                <path d="M220.1-10h0V.5A7.5,7.5,0,0,1,212.6,8H8A7.5,7.5,0,0,0,.5,15.5V31" transform="translate(-51 10)" fill="none" stroke="white" strokeWidth="1" />
                <path d="M55.1-10h0V30.5" transform="translate(128.404 10)" fill="none" stroke="white" strokeWidth="1" />
                <path d="M.5-10h0V6.5A7.5,7.5,0,0,0,8,14h93.6a7.5,7.5,0,0,1,7.5,7.5V31" transform="translate(190 10)" fill="none" stroke="white" strokeWidth="1" />
                <path d="M109.1-10h0V6.5a7.5,7.5,0,0,1-7.5,7.5H8A7.5,7.5,0,0,0,.5,21.5V31" transform="translate(67 10)" fill="none" stroke="white" strokeWidth="1" />
              </g>
              <g transform="translate(51)">
                <path d="M.5-10h0V.5A7.5,7.5,0,0,0,8,8H212.6a7.5,7.5,0,0,1,7.5,7.5V31" transform="translate(197 10)" fill="none" stroke="currentColor" strokeWidth="1" pathLength={100} strokeDasharray="4 100" className="connector-travel text-primary" />
                <path d="M220.1-10h0V.5A7.5,7.5,0,0,1,212.6,8H8A7.5,7.5,0,0,0,.5,15.5V31" transform="translate(-51 10)" fill="none" stroke="currentColor" strokeWidth="1" pathLength={100} strokeDasharray="4 100" className="connector-travel text-primary" style={{ animationDelay: '0.3s' }} />
                <path d="M55.1-10h0V30.5" transform="translate(128.404 10)" fill="none" stroke="currentColor" strokeWidth="1" pathLength={100} strokeDasharray="4 100" className="connector-travel text-primary" style={{ animationDelay: '0.6s' }} />
                <path d="M.5-10h0V6.5A7.5,7.5,0,0,0,8,14h93.6a7.5,7.5,0,0,1,7.5,7.5V31" transform="translate(190 10)" fill="none" stroke="currentColor" strokeWidth="1" pathLength={100} strokeDasharray="4 100" className="connector-travel text-primary" style={{ animationDelay: '0.9s' }} />
                <path d="M109.1-10h0V6.5a7.5,7.5,0,0,1-7.5,7.5H8A7.5,7.5,0,0,0,.5,21.5V31" transform="translate(67 10)" fill="none" stroke="currentColor" strokeWidth="1" pathLength={100} strokeDasharray="4 100" className="connector-travel text-primary" style={{ animationDelay: '1.2s' }} />
              </g>
            </svg>

            <div className="relative flex h-[171px] w-[541px] max-w-full items-center justify-center">
              <div className="flex h-[150px] w-full max-w-[480px] flex-col justify-center gap-2 rounded-2xl border border-white bg-white/60 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold text-slate-structure">{t('lpF2BlindTitle')}</span>
                  <StatusPill tone="primary">{t('lpTermBlindScreening')}</StatusPill>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {['92%', '78%', '41%'].map((score, idx) => (
                    <div key={idx} className="rounded-lg bg-white p-2 text-center shadow-sm">
                      <div className="text-[10px] text-stage-subtle">{t('lpMockCandidateShort', { label: ['A', 'B', 'D'][idx] })}</div>
                      <div className="text-[15px] font-semibold text-cosmic-canvas">{score}</div>
                    </div>
                  ))}
                </div>
              </div>
              <Link
                href={ROUTES.MARKETING.DEMO}
                className="absolute z-[2] inline-flex items-center justify-center rounded-full bg-primary px-5 py-4 text-base text-white shadow-lg shadow-primary/35 transition-colors hover:bg-purple-hover"
              >
                {t('lpF2ReviewCta')}
              </Link>
            </div>
          </div>

          <div className="mt-8 w-full px-3 text-center">
            <MarketingCardTitle>{t('lpF2ApprovalTitle')}</MarketingCardTitle>
            <MarketingCardDescription className="mt-2">{t('lpF2ApprovalDesc')}</MarketingCardDescription>
          </div>
        </MarketingCard>
      </div>
    </section>
  )
}