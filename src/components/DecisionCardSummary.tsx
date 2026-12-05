'use client'

import { Award, CheckCircle2, ClipboardList, Phone, ShieldAlert, ShieldCheck } from 'lucide-react'
import { useTranslate } from '@/context/I18nContext'
import type { DecisionCardView } from '@/lib/decision-card'

interface Props {
  card: DecisionCardView
}

export default function DecisionCardSummary({ card }: Props) {
  const t = useTranslate()

  const recommendationLabel = (rec: string): string => {
    if (rec === 'nominate') return t('recommendationNominate')
    if (rec === 'hold') return t('recommendationHold')
    return t('recommendationDoNotAdvance')
  }

  const recommendationClass = (rec: string): string => {
    if (rec === 'nominate') return 'bg-[var(--color-success-wash)] text-[var(--color-success)]'
    if (rec === 'hold') return 'bg-[var(--color-warning-wash)] text-[var(--color-warning)]'
    return 'bg-[var(--color-error-wash)] text-[var(--color-error)]'
  }

  const screeningLabel = (status: string): string => {
    if (status === 'in_progress') return t('screeningCallInProgress')
    if (status === 'completed') return t('screeningCallCompleted')
    return t('screeningCallNotStarted')
  }

  const screeningClass = (status: string): string => {
    if (status === 'in_progress') return 'bg-[var(--color-warning-wash)] text-[var(--color-warning)]'
    if (status === 'completed') return 'bg-[var(--color-success-wash)] text-[var(--color-success)]'
    return 'bg-[var(--color-paper-2)] text-[var(--color-ink-2)]'
  }

  return (
    <div data-testid="decision-card-panel" className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span
          data-testid="decision-card-recommendation"
          data-recommendation={card.recommendation}
          className={`badge ${recommendationClass(card.recommendation)}`}
        >
          <ShieldCheck size={14} />
          {recommendationLabel(card.recommendation)}
        </span>
        <span
          data-testid="decision-card-match"
          className="badge bg-[var(--color-accent-wash)] text-[var(--color-accent-deep)] tabular-nums"
        >
          <Award size={13} />
          {t('overallMatch')}: {t('matchScore', { score: card.effectiveOverallMatch })}
        </span>
        {card.effectiveOverallMatch !== card.aiOverallMatch && (
          <span
            data-testid="decision-card-original-match"
            className="badge bg-[var(--color-paper-2)] text-[var(--color-ink-2)] tabular-nums"
          >
            {t('originalAiMatch')}: {t('matchScore', { score: card.aiOverallMatch })}
          </span>
        )}
        <span
          data-testid="decision-card-screening-status"
          className={`badge ${screeningClass(card.screeningCallStatus)}`}
        >
          <Phone size={13} />
          {screeningLabel(card.screeningCallStatus)}
        </span>
      </div>

      <p data-testid="decision-card-summary" className="text-sm leading-relaxed text-[var(--color-ink-2)]">
        {card.recommendationSummary}
      </p>

      <div>
        <h3
          data-testid="decision-card-verified-skills"
          className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-ink-2)]"
        >
          <CheckCircle2 size={13} className="text-[var(--color-success)]" />
          {t('verifiedSkills')}
        </h3>
        {card.verifiedSkills.length > 0 ? (
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {card.verifiedSkills.map((skill, idx) => (
              <li
                key={`${skill}-${idx}`}
                data-testid="decision-card-verified-skill"
                className="badge bg-[var(--color-success-wash)] text-[var(--color-success)]"
              >
                {skill}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-xs text-[var(--color-muted)]">{t('noVerifiedSkills')}</p>
        )}
      </div>

      <div>
        <h3
          data-testid="decision-card-open-risks"
          className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-ink-2)]"
        >
          <ShieldAlert size={13} className="text-[var(--color-warning)]" />
          {t('openRisks')}
        </h3>
        {card.openRisks.length > 0 ? (
          <ul className="mt-1.5 list-inside list-disc space-y-1 text-xs text-[var(--color-ink-2)]">
            {card.openRisks.map((risk, idx) => (
              <li key={`${risk}-${idx}`} data-testid="decision-card-open-risk">
                {risk}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-xs text-[var(--color-muted)]">{t('noOpenRisks')}</p>
        )}
      </div>

      {card.hrNotes && card.hrNotes.trim().length > 0 && (
        <div>
          <h3 className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-ink-2)]">
            <ClipboardList size={13} />
            {t('callNotes')}
          </h3>
          <p
            data-testid="decision-card-hr-notes"
            className="mt-1.5 whitespace-pre-wrap rounded-[var(--radius-input)] bg-[var(--color-paper-2)] p-2.5 text-xs leading-relaxed text-[var(--color-ink-2)]"
          >
            {card.hrNotes}
          </p>
        </div>
      )}
    </div>
  )
}