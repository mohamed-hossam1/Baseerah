'use client'

import React, { useRef } from 'react'
import { useTranslate } from '@/context/I18nContext'
import { useScrollScene } from '@/shared/ui/motion/use-scroll-scene'
import { SectionHeader } from '@/shared/ui/section-header'
import { StatusPill } from './mocks'
import { CardHeader, CardShell, Chevron, ProcessRow, RocketIcon } from './process-flow/ui'

const CARD_COUNT = 5
const CARD_HEIGHT = 430
const HIDDEN_Y = CARD_HEIGHT * 1.3

function getCardMotion(progress: number, index: number) {
  const land = index / (CARD_COUNT - 1)
  const start = index === 0 ? -1 : Math.max(0, land - 0.25)
  const recoilY = -(CARD_COUNT - 1 - index) * 8.6
  const recoilScale = 1 - (CARD_COUNT - 1 - index) * 0.05

  let y: number
  if (progress <= start) {
    y = HIDDEN_Y
  } else if (progress < land) {
    const t = (progress - start) / (land - start)
    const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
    y = HIDDEN_Y * (1 - eased)
  } else {
    const denom = Math.max(1 - land, 1e-6)
    y = recoilY * Math.min(1, Math.max(0, (progress - land) / denom))
  }

  let scale = 1
  if (progress > land) {
    const denom = Math.max(1 - land, 1e-6)
    const t = Math.min(1, Math.max(0, (progress - land) / denom))
    scale = 1 + (recoilScale - 1) * t
  }

  return { y, scale }
}

function StepMotion({ index, children }: { index: number; children: React.ReactNode }) {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <div data-process-step style={{ zIndex: index + 1 }} className="pointer-events-auto will-change-transform">
        {children}
      </div>
    </div>
  )
}

export default function ProcessFlow() {
  const t = useTranslate()
  const root = useRef<HTMLElement>(null)

  const MOBILE_STEPS = [
    ['01', t('lpPStep1Title'), t('lpPStep1Desc')],
    ['02', t('lpPStep2Title'), t('lpPStep2Desc')],
    ['03', t('lpPStep3Title'), t('lpPStep3Desc')],
    ['04', t('lpPStep4Title'), t('lpPStep4Desc')],
    ['05', t('lpPStep5Title'), t('lpPStep5Desc')],
  ] as const

  useScrollScene(root, (progress, reducedMotion) => {
    const enhanced = !reducedMotion && window.innerHeight >= 850
    root.current?.toggleAttribute('data-process-enhanced', enhanced)
    const cards = root.current?.querySelectorAll<HTMLElement>('[data-process-step]')
    cards?.forEach((card, index) => {
      if (!enhanced) {
        card.style.transform = index === 0 ? 'none' : `translate3d(0, ${HIDDEN_Y}px, 0)`
        return
      }
      const { y, scale } = getCardMotion(progress, index)
      card.style.transform = `translate3d(0, ${y}px, 0) scale(${scale})`
    })
  }, { disabledBelow: 1280 })

  return (
    <section ref={root} id="workflow" className="marketing-workflow relative bg-transparent text-cosmic-canvas">
      <div className="marketing-workflow-steps px-4 sm:px-6">
        <SectionHeader
          theme="lavender"
          title={t('lpPFlowTitle')}
          titleClassName="text-[clamp(2.55rem,12vw,4rem)]"
        />
        <div className="mt-12 space-y-3">
          {MOBILE_STEPS.map(([step, title, description]) => (
            <article key={step} className="marketing-light-card rounded-[24px] border border-white p-5 shadow-[0_16px_50px_rgba(66,81,107,.08)] backdrop-blur-sm">
              <div className="flex items-center gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-sm font-semibold text-white">{step}</span>
                <h3 className="text-xl font-semibold tracking-[-0.025em]">{title}</h3>
              </div>
              <p className="mt-4 text-[15px] leading-relaxed text-slate-structure">{description}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="marketing-workflow-presentation sticky top-0 h-[100svh] items-center justify-center overflow-hidden px-6 pt-8">
        <div className="w-full max-w-[1193px]">
          <h2 className="text-center text-[39.75px] font-semibold leading-[1.2] tracking-[-0.03em] text-cosmic-canvas">{t('lpPFlowHead1')}<br />{t('lpPFlowHead2')}</h2>
          <div className="h-[31.8px]" />

          <div className="marketing-light-card rounded-[15.9px] border border-white p-[13.9125px]">
            <div className="rounded-[13.9125px] border border-white">
              <div className="flex items-center gap-[11.925px] border-b border-white px-[31.8px] py-[26.8312px] text-slate-structure">
                <RocketIcon />
                <div className="text-[21.8625px] font-bold leading-[1.2] text-slate-structure">{t('lpPFlowWindowTitle')}</div>
                <div className="text-[17.8875px] leading-[1.2] text-slate-structure">{t('lpPFlowWindowHint')}</div>
              </div>

              <div className="marketing-light-card relative flex h-[558.4px] items-center justify-center overflow-hidden">
                <StepMotion index={0}>
                  <CardShell>
                    <CardHeader step={1} title={t('lpPStep1Title')} subtitle={t('lpPStep1CardSub')} />
                    <div className="h-[23.85px]" />
                    <div className="grid grid-cols-2 gap-[19.875px]">
                      {[t('lpPFRole'), t('lpPFSeniority'), t('lpPFTools'), t('lpPFMustHave')].map((label, idx) => (
                        <ProcessRow
                          key={label}
                          label={label}
                          action={idx < 2 ? (
                            <div className="flex h-9 w-[129px] items-center justify-between rounded-[9.9375px] bg-primary px-[15.9px] text-[13.9125px] leading-none text-white">
                              <span>{t('lpPFReview')}</span>
                              <Chevron />
                            </div>
                          ) : (
                            <span className="px-4 text-sm text-slate-structure">{t('lpPFConfirm')}</span>
                          )}
                        />
                      ))}
                    </div>
                    <div className="mt-[19.875px] rounded-[11.925px] border border-white bg-lavender-canvas/50 p-[19.875px] text-[12.72px] leading-[1.5] text-stage-muted">
                      {t('lpPFIntakeHint')}
                    </div>
                  </CardShell>
                </StepMotion>

                <StepMotion index={1}>
                  <CardShell>
                    <CardHeader step={2} title={t('lpPStep2Title')} subtitle={t('lpPStep2CardSub')} />
                    <div className="h-[23.85px]" />
                    <div className="flex items-center gap-[23.85px]">
                      <div className="flex h-[240px] w-[300px] flex-col justify-between rounded-[15.9px] border border-white bg-white p-[19.875px]">
                        <div className="flex items-center gap-2">
                          <img src="/brand/baseerah-logo.png" alt="" className="h-6 w-auto" />
                          <span className="text-[13px] font-semibold text-slate-structure">{t('lpPFManagerLink')}</span>
                        </div>
                        <div className="space-y-2">
                          <div className="h-9 rounded-lg bg-lavender-canvas/60" />
                          <div className="h-9 rounded-lg bg-lavender-canvas/60" />
                          <div className="h-9 rounded-lg bg-primary/90" />
                        </div>
                        <StatusPill tone="primary" className="w-fit">{t('lpPFTwoMinutes')}</StatusPill>
                      </div>
                      <div className="flex-1 space-y-[14.9px]">
                        {[t('lpPFQuestion1'), t('lpPFQuestion2'), t('lpPFQuestion3')].map((q, idx) => (
                          <div key={idx} className="rounded-[11.925px] border border-white bg-white p-[15.9px]">
                            <div className="text-[12.72px] font-semibold text-cosmic-canvas">{q}</div>
                            <div className="mt-2 h-2 w-3/4 rounded-full bg-lavender-tint" />
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardShell>
                </StepMotion>

                <StepMotion index={2}>
                  <CardShell>
                    <CardHeader step={3} title={t('lpPStep3Title')} subtitle={t('lpPStep3CardSub')} />
                    <div className="h-[23.85px]" />
                    <div className="space-y-[14.9px]">
                      {[t('lpF2Criterion1'), t('lpF2Criterion2'), t('lpF2Criterion3')].map((label, idx) => (
                        <ProcessRow
                          key={label}
                          label={label}
                          action={
                            <div className="flex items-center gap-3">
                              <StatusPill tone={idx === 0 ? 'primary' : 'neutral'}>{t('lpPFWeight', { weight: [30, 25, 20][idx] })}</StatusPill>
                              <span className="px-4 text-sm text-slate-structure">{t('lpPFConfirm')}</span>
                            </div>
                          }
                        />
                      ))}
                    </div>
                    <div className="mt-[19.875px] flex justify-end">
                      <div className="flex h-11 items-center rounded-[11.925px] bg-primary px-6 text-[13.9125px] font-semibold text-white">{t('lpPFApprove')}</div>
                    </div>
                  </CardShell>
                </StepMotion>

                <StepMotion index={3}>
                  <CardShell>
                    <CardHeader step={4} title={t('lpPStep4Title')} subtitle={t('lpPStep4CardSub')} />
                    <div className="h-[23.85px]" />
                    <div className="flex items-center gap-[19.875px]">
                      <div className="w-[420px] space-y-[11.925px]">
                        {[t('lpMockCandidateA'), t('lpMockCandidateB'), t('lpMockCandidateC')].map((name, idx) => (
                          <div key={name} className="flex h-[51px] items-center justify-between rounded-[11.925px] border border-white bg-white px-[15.9px]">
                            <span className="text-[13px] font-semibold text-cosmic-canvas">{name}</span>
                            <div className="flex items-center gap-2">
                              <StatusPill tone={idx === 0 ? 'demonstrated' : idx === 1 ? 'claimed' : 'notfound'}>
                                {idx === 0 ? t('lpTermDemonstrated') : idx === 1 ? t('lpTermClaimed') : t('lpTermNotFound')}
                              </StatusPill>
                              <span className="text-[13px] font-semibold text-primary">{[92, 78, 64][idx]}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="flex-1 rounded-[11.925px] border border-white bg-lavender-canvas/50 p-[15.9px]">
                        <div className="text-[11px] font-semibold uppercase tracking-wide text-stage-subtle">{t('lpTermVerificationQuestion')}</div>
                        <div className="mt-2 text-[12.72px] leading-[1.5] text-cosmic-canvas">{t('lpPFVerificationExample')}</div>
                        <div className="mt-3 flex items-center gap-2">
                          <StatusPill tone="demonstrated">{t('lpPFExpected')}</StatusPill>
                          <StatusPill tone="risk">{t('lpPFRedFlag')}</StatusPill>
                        </div>
                      </div>
                    </div>
                  </CardShell>
                </StepMotion>

                <StepMotion index={4}>
                  <CardShell>
                    <CardHeader step={5} title={t('lpPStep5Title')} subtitle={t('lpPStep5CardSub')} />
                    <div className="h-[23.85px]" />
                    <div className="flex items-center gap-[19.875px]">
                      <div className="w-[300px] rounded-[11.925px] border border-white bg-white p-[19.875px]">
                        <div className="flex items-center justify-between">
                          <span className="text-[13px] font-semibold text-cosmic-canvas">{t('lpTermDecisionCard')}</span>
                          <StatusPill tone="demonstrated">{t('lpPFMatch', { score: 92 })}</StatusPill>
                        </div>
                        <div className="mt-3 space-y-2">
                          <div className="h-2 w-full rounded-full bg-lavender-tint" />
                          <div className="h-2 w-3/4 rounded-full bg-lavender-tint" />
                        </div>
                        <div className="mt-3 flex items-center gap-2">
                          <StatusPill tone="risk">{t('lpTermOpenRisk')}: 1</StatusPill>
                          <StatusPill tone="primary">{t('lpPFNominate')}</StatusPill>
                        </div>
                      </div>
                      <div className="flex-1 space-y-[11.925px]">
                        {[t('lpMockCandidateA'), t('lpMockCandidateB')].map((name) => (
                          <div key={name} className="flex h-[51px] items-center justify-between rounded-[11.925px] border border-white bg-white px-[15.9px]">
                            <span className="text-[13px] font-semibold text-cosmic-canvas">{name}</span>
                            <span className="px-4 text-sm text-primary">{t('lpPFShortlisted')}</span>
                          </div>
                        ))}
                        <div className="flex justify-end pt-1">
                          <div className="flex h-10 items-center rounded-[11.925px] bg-primary px-5 text-[13px] font-semibold text-white">{t('lpPFShare')}</div>
                        </div>
                      </div>
                    </div>
                  </CardShell>
                </StepMotion>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}