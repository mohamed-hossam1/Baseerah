import { MessagesSquare, ScanEye, ClipboardCheck, BadgeCheck } from 'lucide-react'
import { useTranslate } from '@/context/I18nContext'
import { SectionHeader } from '@/shared/ui/section-header'

const CAPABILITIES = [
  {
    icon: MessagesSquare,
    titleKey: 'feature1Title',
    descKey: 'feature1Desc',
    termKey: 'lpTermEvaluationMatrix',
  },
  {
    icon: ScanEye,
    titleKey: 'feature2Title',
    descKey: 'feature2Desc',
    termKey: 'lpTermBlindScreening',
  },
  {
    icon: ClipboardCheck,
    titleKey: 'feature3Title',
    descKey: 'feature3Desc',
    termKey: 'lpTermVerificationQuestion',
  },
  {
    icon: BadgeCheck,
    titleKey: 'feature4Title',
    descKey: 'feature4Desc',
    termKey: 'lpTermDecisionCard',
  },
] as const

export default function FeaturesOneTool() {
  const t = useTranslate()

  return (
    <section
      id="features"
      className="w-full border-b border-[var(--color-rule)] bg-[var(--color-paper)] py-14 sm:py-16 lg:py-20"
    >
      <div className="container flex flex-col gap-8">
        <SectionHeader
          theme="paper"
          align="start"
          title={`${t('lpF1Title1')} ${t('lpF1Title2')}`}
          description={t('lpF1Desc')}
        />

        <div className="panel-cut grid grid-cols-1 overflow-hidden sm:grid-cols-2">
          {CAPABILITIES.map(({ icon: Icon, titleKey, descKey, termKey }, idx) => (
            <article
              key={titleKey}
              className={`flex flex-col gap-3 p-5 sm:p-6 ${
                idx < 2 ? 'border-b border-[var(--color-rule)]' : ''
              } ${idx % 2 === 0 ? 'sm:border-e sm:border-[var(--color-rule)]' : ''}`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-accent-deep)]">
                  <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <span className="font-[family-name:var(--font-display)] text-[length:var(--text-xs)] font-medium text-[var(--color-muted)]">
                  {t(termKey)}
                </span>
              </div>
              <div>
                <h3 className="font-[family-name:var(--font-display)] text-[length:var(--text-lg)] font-medium leading-[1.25] text-[var(--color-ink)]">
                  {t(titleKey)}
                </h3>
                <p className="mt-2 text-[length:var(--text-sm)] leading-[1.6] text-[var(--color-ink-2)]">
                  {t(descKey)}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}