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
    if (rec === 'nominate') return 'bg-green-50 text-green-700'
    if (rec === 'hold') return 'bg-amber-50 text-amber-700'
    return 'bg-rose-50 text-rose-700'
  }

  const screeningLabel = (status: string): string => {
    if (status === 'in_progress') return t('screeningCallInProgress')
    if (status === 'completed') return t('screeningCallCompleted')
    return t('screeningCallNotStarted')
  }

  const screeningClass = (status: string): string => {
    if (status === 'in_progress') return 'bg-amber-50 text-amber-700'
    if (status === 'completed') return 'bg-green-50 text-green-700'
    return 'bg-ink-100 text-ink-600'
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
        <span data-testid="decision-card-match" className="badge bg-primary-50 text-primary-700">
          <Award size={13} />
          {t('overallMatch')}: {t('matchScore', { score: card.effectiveOverallMatch })}
        </span>
        {card.effectiveOverallMatch !== card.aiOverallMatch && (
          <span data-testid="decision-card-original-match" className="badge bg-ink-100 text-ink-600">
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

      <p data-testid="decision-card-summary" className="text-sm leading-relaxed text-ink-700">
        {card.recommendationSummary}
      </p>

      <div>
        <h3
          data-testid="decision-card-verified-skills"
          className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-600"
        >
          <CheckCircle2 size={13} className="text-green-600" />
          {t('verifiedSkills')}
        </h3>
        {card.verifiedSkills.length > 0 ? (
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {card.verifiedSkills.map((skill, idx) => (
              <li
                key={`${skill}-${idx}`}
                data-testid="decision-card-verified-skill"
                className="badge bg-green-50 text-green-700"
              >
                {skill}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-xs text-ink-400">{t('noVerifiedSkills')}</p>
        )}
      </div>

      <div>
        <h3
          data-testid="decision-card-open-risks"
          className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-600"
        >
          <ShieldAlert size={13} className="text-amber-600" />
          {t('openRisks')}
        </h3>
        {card.openRisks.length > 0 ? (
          <ul className="mt-1.5 list-inside list-disc space-y-1 text-xs text-amber-800">
            {card.openRisks.map((risk, idx) => (
              <li key={`${risk}-${idx}`} data-testid="decision-card-open-risk">
                {risk}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-xs text-ink-400">{t('noOpenRisks')}</p>
        )}
      </div>

      {card.hrNotes && card.hrNotes.trim().length > 0 && (
        <div>
          <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-600">
            <ClipboardList size={13} />
            {t('callNotes')}
          </h3>
          <p
            data-testid="decision-card-hr-notes"
            className="mt-1.5 whitespace-pre-wrap rounded-xl bg-ink-50 p-2.5 text-xs leading-relaxed text-ink-700"
          >
            {card.hrNotes}
          </p>
        </div>
      )}
    </div>
  )
}