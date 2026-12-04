'use client'

import { useRef } from 'react'
import { useTranslate } from '@/context/I18nContext'
import { ROUTES } from '@/shared/routes'
import { interpolate, useScrollScene } from '@/shared/ui/motion/use-scroll-scene'
import { MarketingCta } from './MarketingCta'
import DemoCta from './DemoCta'
import BrandOutline from './BrandOutline'
import { StatusPill } from './mocks'

const CURVES = [
  'M0 92 C124 164 254 251 366 278 C476 305 590 291 786 291',
  'M0 153 C130 213 258 278 370 302 C481 326 600 309 786 309',
  'M0 214 C135 255 268 311 374 324 C492 339 606 327 786 327',
  'M0 274 C145 303 278 333 379 343 C500 355 612 345 786 345',
  'M0 334 C151 342 283 355 386 358 C507 361 620 362 786 363',
  'M0 393 C151 382 283 367 386 373 C507 379 620 378 786 380',
  'M0 453 C143 423 275 394 379 390 C498 386 613 395 786 397',
  'M0 513 C134 465 266 420 374 406 C490 390 608 407 786 415',
  'M0 574 C124 509 257 445 366 423 C478 401 596 419 786 433',
] as const

const MARQUEE_TERMS = [
  'lpTermEvaluationMatrix',
  'lpTermBlindScreening',
  'lpTermDemonstrated',
  'lpTermClaimed',
  'lpTermNotFound',
  'lpTermVerificationQuestion',
  'lpTermScreeningCall',
  'lpTermOpenRisk',
  'lpTermDecisionCard',
  'lpTermWorkspace',
  'lpTermCriterion',
  'lpTermShortlist',
] as const

function PlatformRow({ reverse = false }: { reverse?: boolean }) {
  const t = useTranslate()
  const labels = MARQUEE_TERMS.map((key) => t(key))

  return (
    <div className={`flex w-max ${reverse ? 'animate-marquee-right' : 'animate-marquee-left'}`}>
      {[...labels, ...labels, ...labels].map((name, index) => (
        <div
          key={`${name}-${index}`}
          className="mx-2 flex items-center gap-2.5 rounded-full border border-white/[0.055] bg-cosmic-card/90 px-5 py-2.5 text-sm font-medium text-stage-muted"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
          <span>{name}</span>
        </div>
      ))}
    </div>
  )
}

function CurveSet({ mirrored = false }: { mirrored?: boolean }) {
  return (
    <g transform={mirrored ? 'translate(1908 0) scale(-1 1)' : undefined}>
      {CURVES.map((path, index) => (
        <path
          key={`base-${index}`}
          d={path}
          fill="none"
          stroke="#536078"
          strokeOpacity={index === 4 ? 0.34 : 0.28}
          strokeWidth="0.85"
          vectorEffect="non-scaling-stroke"
        />
      ))}
      {CURVES.map((path, index) => {
        if (index === 1 || index === 4 || index === 7) return null
        const animationStyle = {
          animationDelay: `${-(index * 1.19 + (mirrored ? 2.7 : 0))}s`,
          animationDuration: `${6.2 + (index % 3) * 0.75}s`,
        }
        return (
          <g key={`pulse-${index}`}>
            <path
              d={path}
              pathLength="100"
              fill="none"
              stroke="url(#hero-led-gradient)"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray="13 87"
              vectorEffect="non-scaling-stroke"
              className="hero-led-pulse hero-led-pulse-glow"
              style={animationStyle}
            />
            <path
              d={path}
              pathLength="100"
              fill="none"
              stroke="url(#hero-led-gradient)"
              strokeWidth="1.15"
              strokeLinecap="round"
              strokeDasharray="13 87"
              vectorEffect="non-scaling-stroke"
              className="hero-led-pulse"
              style={animationStyle}
            />
          </g>
        )
      })}
    </g>
  )
}

function HeroCurves() {
  return (
    <svg viewBox="0 0 1908 936" preserveAspectRatio="none" aria-hidden="true" className="h-full w-full">
      <defs>
        <linearGradient id="hero-led-gradient" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7153ff" stopOpacity="0" />
          <stop offset="0.35" stopColor="#7153ff" stopOpacity="0.62" />
          <stop offset="0.72" stopColor="#8d72ff" stopOpacity="0.98" />
          <stop offset="1" stopColor="#79a9ff" stopOpacity="0" />
        </linearGradient>
        <filter id="hero-led-glow" x="-20%" y="-80%" width="140%" height="260%">
          <feGaussianBlur stdDeviation="4.5" />
        </filter>
      </defs>
      <CurveSet />
      <CurveSet mirrored />
    </svg>
  )
}

function HeroDashboardMock() {
  const t = useTranslate()
  const rows = [
    { name: 'lpMockCandidateA', score: '92%', tone: 'demonstrated' as const, tag: 'lpTermDemonstrated' },
    { name: 'lpMockCandidateB', score: '78%', tone: 'claimed' as const, tag: 'lpTermClaimed' },
    { name: 'lpMockCandidateC', score: '64%', tone: 'demonstrated' as const, tag: 'lpTermDemonstrated' },
    { name: 'lpMockCandidateD', score: '41%', tone: 'notfound' as const, tag: 'lpTermNotFound' },
  ]
  return (
    <div className="rounded-[18px] border border-slate-structure/60 bg-cosmic-card p-2.5 sm:rounded-[22px] sm:p-3">
      <div className="overflow-hidden rounded-[13px] border border-white/10 bg-cosmic-raised/60 sm:rounded-[16px]">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <img src="/brand/baseerah-logo.png" alt="" className="h-5 w-auto" />
            <span className="text-[12px] font-semibold text-white">{t('lpMockWorkspaceTitle')}</span>
          </div>
          <StatusPill tone="primary">{t('lpTermEvaluationMatrix')}</StatusPill>
        </div>
        <div className="grid grid-cols-[1fr_auto] gap-2 p-3">
          <div className="space-y-2">
            {rows.map((row) => (
              <div key={row.name} className="flex items-center justify-between rounded-lg border border-white/10 bg-cosmic-card px-3 py-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/20 text-[10px] font-semibold text-white">
                    {row.name.charAt(0)}
                  </span>
                  <span className="text-[11.5px] font-medium text-stage-muted">{t(row.name)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusPill tone={row.tone}>{t(row.tag)}</StatusPill>
                  <span className="text-[12px] font-semibold text-white">{row.score}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="hidden w-[132px] flex-col justify-between rounded-lg border border-white/10 bg-cosmic-card p-3 sm:flex">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-wide text-stage-subtle">{t('lpMockMatchLabel')}</div>
              <div className="mt-1 text-2xl font-semibold text-white">78%</div>
            </div>
            <div className="space-y-1.5">
              {['A', 'B', 'C', 'D'].map((label, idx) => (
                <div key={label} className="h-1.5 rounded-full bg-white/10">
                  <div className="h-1.5 rounded-full bg-primary" style={{ width: `${[92, 78, 64, 41][idx]}%` }} />
                </div>
              ))}
            </div>
            <StatusPill tone="risk" className="w-fit">{t('lpTermOpenRisk')}: 1</StatusPill>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Hero({ isAuthenticated = false }: { isAuthenticated?: boolean } = {}) {
  const t = useTranslate()
  const root = useRef<HTMLElement>(null)
  const curves = useRef<HTMLDivElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const dashboard = useRef<HTMLDivElement>(null)
  const outline = useRef<HTMLDivElement>(null)
  const marquees = useRef<HTMLDivElement>(null)

  useScrollScene(root, (progress, reducedMotion) => {
    const elements = [curves.current, copy.current, dashboard.current, outline.current, marquees.current]
    if (reducedMotion || window.innerHeight < 900) {
      elements.forEach((element) => element?.removeAttribute('style'))
      return
    }

    const viewport = window.innerHeight
    if (curves.current) {
      curves.current.style.transform = `translate3d(0, ${interpolate(progress, [0, 1], [0, -0.14 * viewport])}px, 0)`
    }
    if (copy.current) {
      const y = interpolate(progress, [0, 0.42, 1], [0, -0.61 * viewport, -0.84 * viewport])
      copy.current.style.transform = `translate3d(0, ${y}px, 0)`
      copy.current.style.opacity = String(interpolate(progress, [0, 0.44, 0.62], [1, 1, 0]))
    }
    if (dashboard.current) {
      const y = interpolate(progress, [0, 0.62, 1], [0, -0.61 * viewport, -1.14 * viewport])
      const scale = interpolate(progress, [0, 0.56, 1], [1, 1.045, 0.98])
      dashboard.current.style.transform = `translate3d(0, ${y}px, 0) scale(${scale})`
    }
    if (outline.current) {
      outline.current.style.opacity = String(interpolate(progress, [0.08, 0.42, 0.84], [0, 0.65, 0.25]))
    }
    if (marquees.current) {
      const y = interpolate(progress, [0.34, 0.92], [0.18 * viewport, -0.38 * viewport])
      marquees.current.style.transform = `translate3d(0, ${y}px, 0)`
      marquees.current.style.opacity = String(interpolate(progress, [0.34, 0.57, 0.9], [0, 1, 0.25]))
    }
  }, { disabledBelow: 1280 })

  return (
    <section ref={root} id="home" className="marketing-hero relative h-[295svh] bg-cosmic-canvas">
      <div className="marketing-hero-stage sticky top-0 h-svh">
        <div className="marketing-hero-surface relative h-full overflow-hidden rounded-b-[47.7px] border-x border-b border-slate-structure/40 bg-cosmic-card mx-[3.125vw] max-sm:mx-0 max-sm:rounded-b-[34px] max-sm:border-x-0">
          <div ref={curves} className="pointer-events-none absolute inset-0 z-0 opacity-90">
            <HeroCurves />
          </div>

          <div
            ref={copy}
            className="marketing-hero-copy relative z-10 mx-auto flex max-w-[1420px] flex-col items-center px-5 pt-[25.2vh] text-center"
          >
            <h1 className="max-w-full [text-wrap:balance] text-[clamp(2.25rem,1rem+4.8vw,7.75rem)] font-normal leading-[1.12] tracking-[-0.045em] text-white xl:leading-[1]">
              {t('lpHeroTitle1')}<br />{t('lpHeroTitle2')}
            </h1>
            <p className="mt-[18px] max-w-[65ch] [text-wrap:pretty] text-[clamp(1rem,.9rem+.35vw,1.35rem)] font-normal leading-[1.5] text-white/95">
              {t('lpHeroSubtitle')}
            </p>
            {isAuthenticated ? (
              <MarketingCta href={ROUTES.APP.WORKSPACE} size="lg" className="mt-[33px]">
                {t('lpNavDashboard')}
              </MarketingCta>
            ) : (
              <DemoCta size="lg" className="mt-[33px]" />
            )}
            <div className="mt-10 flex max-w-[690px] flex-col items-center xl:mt-[96px]">
              <p className="text-[clamp(.88rem,.94vw,1.12rem)] leading-[1.45] tracking-[.006em] text-stage-muted">
                {t('lpHeroNote1')}{' '}<br className="hidden sm:block" />{t('lpHeroNote2')}
              </p>
              <span className="mt-[13px] text-sm font-semibold tracking-wide text-purple-focus">{t('lpHeroLabel')}</span>
            </div>
          </div>

          <div
            ref={outline}
            aria-hidden="true"
            dir="ltr"
            className="marketing-hero-wordmark pointer-events-none absolute left-1/2 top-[44vh] z-[1] w-[80vw] max-w-[1450px] text-stage-muted opacity-0"
          >
            <BrandOutline />
          </div>

          <div className="marketing-hero-dashboard absolute left-1/2 top-[88.4vh] z-20 w-[min(67vw,1280px)]">
            <div ref={dashboard} className="origin-top will-change-transform">
              <div className="rounded-[24px] border border-slate-structure/75 bg-cosmic-card p-[11px] shadow-[0_34px_105px_rgba(0,0,0,.7),0_0_46px_rgba(100,55,252,.1)] sm:rounded-[29px] sm:p-[13px]">
                <HeroDashboardMock />
              </div>
            </div>
          </div>

          <div
            ref={marquees}
            className="marketing-hero-marquees absolute inset-x-0 top-[108vh] z-10 space-y-4 overflow-hidden"
          >
            <PlatformRow />
            <PlatformRow reverse />
            <div className="pointer-events-none absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-cosmic-card to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-cosmic-card to-transparent" />
          </div>
        </div>
      </div>
    </section>
  )
}