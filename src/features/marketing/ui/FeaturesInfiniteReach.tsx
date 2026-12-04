import { useTranslate } from '@/context/I18nContext'
import { Sparkles, RefreshCw, CheckCircle2, CircleDot } from 'lucide-react'
import { MarketingCard } from './MarketingCard'
import { PondRipple } from './PondRipple'
import { SectionHeader } from '@/shared/ui/section-header'
import { StatusPill } from './mocks'

const CONTEXT_ITEMS = [
  { name: 'lpF3Ctx1', x: 32 },
  { name: 'lpF3Ctx2', x: 141 },
  { name: 'lpF3Ctx3', x: 250 },
  { name: 'lpF3Ctx4', x: 359 },
  { name: 'lpF3Ctx5', x: 468 },
] as const

function ContextIconRow({ className }: { className: string }) {
  const t = useTranslate()
  return (
    <div className={className}>
      {CONTEXT_ITEMS.map(({ name }) => (
        <div key={name} className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white shadow-sm" title={t(name)}>
          <span className="h-2 w-2 rounded-full bg-primary/70" />
        </div>
      ))}
    </div>
  )
}

export default function FeaturesInfiniteReach() {
  const t = useTranslate()

  const rows = [
    { label: t('lpF3Row1'), tone: 'demonstrated' as const, icon: CheckCircle2, tag: 'lpTermDemonstrated' },
    { label: t('lpF3Row2'), tone: 'claimed' as const, icon: CircleDot, tag: 'lpTermClaimed' },
    { label: t('lpF3Row3'), tone: 'primary' as const, icon: RefreshCw, tag: 'lpF3InProgress' },
  ]

  return (
    <section className="relative w-full bg-transparent px-4 py-[clamp(4rem,8vw,9.375rem)] text-cosmic-canvas sm:px-6">
      <div className="mx-auto max-w-[1192.5px]">
        <SectionHeader
          theme="lavender"
          className="mb-[clamp(2.5rem,5vw,6.25rem)]"
          title={<>{t('lpF3Title1')}{' '}<br className="hidden sm:inline" />{t('lpF3Title2')}</>}
          description={t('lpF3Desc')}
        />

        {/* Top feature banner card */}
        <MarketingCard className="mb-7 flex min-h-[345px] flex-col items-center gap-10 p-5 sm:p-8 transition-shadow hover:shadow-md lg:flex-row lg:p-[52px]">
          <div className="space-y-4 lg:w-1/2">
            <h3 className="max-w-[480px] text-[34px] font-semibold leading-[1.18] tracking-[-0.035em] text-cosmic-canvas">{t('lpF3BannerTitle')}</h3>
            <p className="max-w-[470px] text-[17px] leading-[1.48] text-slate-structure">{t('lpF3BannerDesc')}</p>
          </div>

          <div className="relative flex min-h-[240px] w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-white bg-white/40 p-3 sm:p-6 lg:w-1/2">
            <PondRipple size="lg" />
            <ContextIconRow className="relative z-10 mb-4 grid w-full max-w-sm grid-cols-5 items-center justify-items-center gap-1 sm:gap-3" />
            <div className="group relative z-10 my-2">
              <div className="absolute -inset-1 rounded-full bg-primary/30 blur-md transition-all group-hover:bg-primary/50" />
              <div className="relative flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-xs font-semibold text-white shadow-lg shadow-primary/40">
                <Sparkles className="h-4 w-4 text-purple-200" />
                <span>{t('lpF3Brain')}</span>
              </div>
            </div>
            <ContextIconRow className="relative z-10 mt-4 grid w-full max-w-sm grid-cols-5 items-center justify-items-center gap-1 sm:gap-3" />
          </div>
        </MarketingCard>

        {/* Two-column sub-cards */}
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-2">
          {/* Card 1: Small steps */}
          <MarketingCard className="flex min-h-[478px] flex-col justify-between p-5 sm:p-8 transition-shadow hover:shadow-md lg:p-12">
            <div className="mb-8 space-y-3 rounded-xl border border-white bg-white/40 p-3 sm:p-6">
              {rows.map((row, idx) => {
                const Icon = row.icon
                return (
                  <div
                    key={idx}
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-white p-3 shadow-sm ${row.tone === 'primary' ? 'border-primary/30' : 'border-slate-200'}`}
                  >
                    <span className="text-xs font-medium text-slate-800">{row.label}</span>
                    <StatusPill tone={row.tone === 'primary' ? 'primary' : row.tone === 'demonstrated' ? 'demonstrated' : 'claimed'}>
                      <Icon className={`h-3 w-3 ${row.tone === 'primary' ? 'animate-spin' : ''}`} />
                      {t(row.tag)}
                    </StatusPill>
                  </div>
                )
              })}
            </div>

            <div>
              <h3 className="mb-2 text-[34px] font-semibold leading-[1.18] tracking-[-0.035em] text-cosmic-canvas">
                {t('lpF3SmallTitle1')}<br />{t('lpF3SmallTitle2')}
              </h3>
              <p className="text-[17px] leading-[1.48] text-slate-structure">{t('lpF3SmallDesc')}</p>
            </div>
          </MarketingCard>

          {/* Card 2: Connected context */}
          <MarketingCard className="flex min-h-[478px] flex-col justify-between p-5 sm:p-8 transition-shadow hover:shadow-md lg:p-12">
            <div className="mb-8 overflow-hidden rounded-xl border border-white bg-white/40 p-3 sm:p-6">
              <div className="relative mx-auto h-[240px] w-full max-w-[500px]">
                <div className="absolute inset-x-0 top-0 z-10 grid grid-cols-5 items-start gap-1">
                  {CONTEXT_ITEMS.map((platform) => (
                    <div key={platform.name} className="flex min-w-0 flex-col items-center gap-1 rounded-[10px] border border-white bg-white px-1 py-2 text-center shadow-sm sm:gap-2">
                      <span className="h-2 w-2 rounded-full bg-primary/70" />
                      <div className="min-w-0 leading-tight [overflow-wrap:anywhere]">
                        <div className="text-[9px] font-semibold text-cosmic-canvas">{t(platform.name)}</div>
                        <div className="text-[8px] text-stage-subtle">{t('lpF3Context')}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <svg viewBox="0 0 500 240" preserveAspectRatio="none" className="absolute inset-0 z-0 h-full w-full overflow-visible">
                  <g fill="none" stroke="#fff" strokeWidth="16" opacity="0.55">
                    {CONTEXT_ITEMS.map(({ name, x }) => (
                      <path key={name} d={x === 250 ? 'M250,50 L250,150' : `M${x},50 C${x},128 250,96 250,150`} />
                    ))}
                  </g>
                  <g fill="none" stroke="currentColor" strokeWidth="4" className="text-stage-muted">
                    {CONTEXT_ITEMS.map(({ name, x }) => (
                      <path key={name} d={x === 250 ? 'M250,50 L250,150' : `M${x},50 C${x},128 250,96 250,150`} className="path-dash" />
                    ))}
                  </g>
                </svg>

                <div className="absolute left-1/2 top-[150px] z-10 flex -translate-x-1/2 flex-col items-center">
                  <div className="relative flex h-[56px] w-[56px] items-center justify-center">
                    <PondRipple size="md" />
                    <div className="relative z-10 flex h-[52px] w-[52px] items-center justify-center rounded-[13px] bg-white shadow-md">
                      <svg xmlns="http://www.w3.org/2000/svg" width="26" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-primary">
                        <path d="M4 19V5a2 2 0 0 1 2-2h9l5 5v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" />
                        <path d="M14 3v5h5M8 13h8M8 17h5" />
                      </svg>
                    </div>
                  </div>
                  <span className="mt-3 w-max max-w-[200px] text-center text-[15.9px] font-medium text-primary">{t('lpF3Connected')}</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-[34px] font-semibold leading-[1.18] tracking-[-0.035em] text-cosmic-canvas">
                {t('lpF3SeeTitle1')}<br />{t('lpF3SeeTitle2')}
              </h3>
              <p className="text-[17px] leading-[1.48] text-slate-structure">{t('lpF3SeeDesc')}</p>
            </div>
          </MarketingCard>
        </div>
      </div>
    </section>
  )
}