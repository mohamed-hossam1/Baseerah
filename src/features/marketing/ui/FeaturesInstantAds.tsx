import { ArrowRight, ShieldCheck } from 'lucide-react'
import { useTranslate } from '@/context/I18nContext'
import { SectionHeader } from '@/shared/ui/section-header'
import { StatusPill } from './mocks'

const CRITERIA = [
  { nameKey: 'lpF2Criterion1', weight: '30%' },
  { nameKey: 'lpF2Criterion2', weight: '25%' },
  { nameKey: 'lpF2Criterion3', weight: '20%' },
  { nameKey: 'lpF2Criterion4', weight: '15%' },
] as const

export default function FeaturesInstantAds() {
  const t = useTranslate()

  return (
    <section className="w-full border-b border-[var(--color-rule)] bg-[var(--color-paper-2)] py-14 sm:py-16 lg:py-20">
      <div className="container flex flex-col gap-8">
        <SectionHeader
          theme="paper"
          align="start"
          title={t('lpF2MatrixTitle')}
          description={t('lpF2ApprovalDesc')}
        />

        <div className="panel-cut grid grid-cols-1 overflow-hidden md:grid-cols-2">
          <div className="flex min-w-0 flex-col border-b border-[var(--color-rule)] md:border-b-0 md:border-e">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--color-rule)] bg-[var(--color-paper-3)]/60 px-4 py-3">
              <span className="flex items-center gap-2 font-[family-name:var(--font-display)] text-[length:var(--text-sm)] font-medium text-[var(--color-ink)]">
                <ShieldCheck size={15} strokeWidth={1.8} className="shrink-0 text-[var(--color-accent-deep)]" aria-hidden="true" />
                {t('lpTermBlindScreening')}
              </span>
              <span className="text-[length:var(--text-xs)] text-[var(--color-muted)]">{t('lpF2Illustrative')}</span>
            </div>

            <div className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
              <div className="space-y-2 text-[length:var(--text-sm)] leading-[1.65] text-[var(--color-ink-2)]">
                <p className="font-mono text-[length:var(--text-xs)] leading-relaxed text-[var(--color-muted)]">
                  {t('lpF1JdPlaceholder')} {t('lpF2ChatUser')}
                </p>
                <p>
                  <span className="font-medium text-[var(--color-ink)]">{t('lpTermBlindScreening')}:</span>{' '}
                  {t('lpF2ApprovalDesc')}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-rule)] pt-3">
                <span className="font-[family-name:var(--font-display)] text-[length:var(--text-xs)] font-medium text-[var(--color-ink)]">
                  {t('lpTermCriterion')}: {t('lpF2Criterion1')}
                </span>
                <StatusPill tone="claimed">{t('lpTermClaimed')}</StatusPill>
              </div>
            </div>
          </div>

          <div className="flex min-w-0 flex-col">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--color-rule)] bg-[var(--color-paper-3)]/60 px-4 py-3">
              <span className="font-[family-name:var(--font-display)] text-[length:var(--text-sm)] font-medium text-[var(--color-ink)]">
                {t('lpTermEvaluationMatrix')}
              </span>
              <StatusPill tone="accent">{t('lpF2Approved')}</StatusPill>
            </div>

            <div className="flex flex-1 flex-col divide-y divide-[var(--color-rule)]">
              {CRITERIA.map(({ nameKey, weight }) => (
                <div key={nameKey} className="flex items-center justify-between gap-3 px-4 py-2 text-[length:var(--text-xs)]">
                  <span className="text-[var(--color-ink-2)]">{t(nameKey)}</span>
                  <span className="font-mono tabular-nums text-[var(--color-muted)]">{weight}</span>
                </div>
              ))}

              <div className="flex flex-col gap-2 bg-[var(--color-paper-2)]/50 px-4 py-3">
                <div className="flex items-center gap-2">
                  <ArrowRight size={13} strokeWidth={1.8} className="shrink-0 text-[var(--color-accent-deep)] rtl:-scale-x-100" aria-hidden="true" />
                  <span className="font-[family-name:var(--font-display)] text-[length:var(--text-xs)] font-medium text-[var(--color-ink)]">
                    {t('lpTermVerificationQuestion')}
                  </span>
                </div>
                <p className="text-[length:var(--text-xs)] leading-[1.6] text-[var(--color-ink-2)]">
                  {t('lpPFVerificationExample')}
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-[11px]">
                  <span className="text-[var(--color-success)]">{t('lpPFExpected')}</span>
                  <span className="text-[var(--color-error)]">{t('lpPFRedFlag')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}