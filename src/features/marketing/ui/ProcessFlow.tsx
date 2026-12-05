'use client'

import { useState } from 'react'
import { useTranslate } from '@/context/I18nContext'
import { SectionHeader } from '@/shared/ui/section-header'
import { WorkflowStageRow } from './process-flow/ui'

export default function ProcessFlow() {
  const t = useTranslate()
  const [activeStep, setActiveStep] = useState<number>(0)

  const steps = [
    {
      title: t('lpPStep1Title'),
      desc: t('lpPStep1Desc'),
      detail: t('lpPStep1CardSub'),
      artifact: t('lpPFRole'),
    },
    {
      title: t('lpPStep2Title'),
      desc: t('lpPStep2Desc'),
      detail: t('lpPStep2CardSub'),
      artifact: `${t('lpPFManagerLink')} · ${t('lpPFTwoMinutes')}`,
    },
    {
      title: t('lpPStep3Title'),
      desc: t('lpPStep3Desc'),
      detail: t('lpPStep3CardSub'),
      artifact: t('lpPFApprove'),
    },
    {
      title: t('lpPStep4Title'),
      desc: t('lpPStep4Desc'),
      detail: t('lpPStep4CardSub'),
      artifact: t('lpTermScreeningCall'),
    },
    {
      title: t('lpPStep5Title'),
      desc: t('lpPStep5Desc'),
      detail: t('lpPStep5CardSub'),
      artifact: t('lpTermDecisionCard'),
    },
  ]

  return (
    <section
      id="workflow"
      className="w-full border-b border-[var(--color-rule)] bg-[var(--color-paper)] py-14 sm:py-16 lg:py-20"
    >
      <div className="container flex flex-col gap-8">
        <SectionHeader
          theme="paper"
          align="start"
          title={t('lpPFlowTitle')}
          description={t('lpPFlowWindowHint')}
        />

        <div className="panel-cut divide-y divide-[var(--color-rule)] overflow-hidden">
          {steps.map((step, idx) => (
            <WorkflowStageRow
              key={step.title}
              step={idx + 1}
              title={step.title}
              description={step.desc}
              detail={step.detail}
              artifact={step.artifact}
              open={activeStep === idx}
              onToggle={() => setActiveStep(activeStep === idx ? -1 : idx)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}