'use client'

import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ClipboardList,
  FileCheck2,
  Phone,
  Printer,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react'
import Brand from './Brand'
import { useTranslate } from '@/context/I18nContext'
import type { PublicShortlistData } from '@/lib/decision-card-store'

interface Props {
  data: PublicShortlistData | null
}

export default function ShortlistShareView({ data }: Props) {
  const t = useTranslate()

  if (!data || data.shortlistedCount === 0 || data.candidates.length === 0) {
    return (
      <div data-testid="shortlist-share-view" className="flex min-h-[100dvh] flex-col bg-lavender-canvas print:bg-white print:min-h-0">
        <header className="bg-cosmic-card px-5 py-4 print:hidden">
          <Brand light />
        </header>
        <main className="flex flex-1 items-center justify-center p-5 print:p-0">
          <section
            data-testid="shortlist-invalid-token"
            className="card w-full max-w-md p-6 text-center print:border print:border-ink-300 print:shadow-none"
          >
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <AlertTriangle size={26} />
            </span>
            <h1 className="mt-4 text-xl font-semibold text-ink-900">{t('shortlistInvalidTitle')}</h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">{t('shortlistInvalidDesc')}</p>
          </section>
        </main>
      </div>
    )
  }

  const recommendationLabel = (rec: string): string => {
    if (rec === 'nominate') return t('recommendationNominate')
    if (rec === 'hold') return t('recommendationHold')
    return t('recommendationDoNotAdvance')
  }

  const recommendationClass = (rec: string): string => {
    if (rec === 'nominate') return 'bg-green-50 text-green-700 border border-green-200'
    if (rec === 'hold') return 'bg-amber-50 text-amber-700 border border-amber-200'
    return 'bg-rose-50 text-rose-700 border border-rose-200'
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
    <div
      data-testid="shortlist-share-view"
      className="flex min-h-[100dvh] flex-col bg-lavender-canvas print:bg-white print:min-h-0"
    >
      <header className="bg-cosmic-card px-4 py-4 sm:px-6 print:hidden">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3">
          <Brand light />
          <button
            type="button"
            data-testid="print-shortlist"
            onClick={() => window.print()}
            className="btn-secondary min-h-9 border-ink-600 bg-ink-800 px-3.5 py-1.5 text-xs text-white hover:border-primary-400 hover:bg-primary-600 hover:text-white print:hidden"
          >
            <Printer size={15} />
            {t('printShortlist')}
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 space-y-5 p-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:p-6 print:max-w-none print:space-y-4 print:p-0">
        <section className="card p-5 sm:p-6 print:border print:border-ink-300 print:p-4 print:shadow-none">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[.14em] text-primary-600">
                {t('shortlistTitle')}
              </p>
              <h1 className="mt-1.5 text-xl font-semibold tracking-tight text-ink-900 sm:text-2xl">
                {data.jobTitle}
              </h1>
            </div>
            <div className="shrink-0">
              <span
                data-testid="shortlist-count"
                className="badge bg-primary-50 text-primary-700"
              >
                <FileCheck2 size={14} />
                {t('shortlistedCount', { count: data.shortlistedCount })}
              </span>
            </div>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-ink-600">{t('shortlistSubtitle')}</p>
        </section>

        <div className="space-y-4 print:space-y-3">
          {data.candidates.map((candidate) => (
            <article
              key={candidate.rank}
              data-testid="decision-card"
              data-rank={candidate.rank}
              className="card break-inside-avoid p-4 sm:p-5 print:break-inside-avoid print:border print:border-ink-300 print:p-4 print:shadow-none"
            >
              <div className="flex flex-col gap-3 border-b border-ink-200 pb-3.5 sm:flex-row sm:items-start sm:justify-between print:flex-row print:pb-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    data-testid="decision-card-rank"
                    className="badge shrink-0 bg-primary-600 text-white print:bg-white print:text-ink-900 print:border print:border-ink-400"
                  >
                    <Award size={14} />
                    {t('rankLabel', { rank: candidate.rank })}
                  </span>
                  <div className="min-w-0">
                    <h2
                      data-testid="decision-card-label"
                      className="truncate text-base font-semibold text-ink-900"
                    >
                      {t('compareCandidateLabel', { label: candidate.anonymizedLabel })}
                    </h2>
                    <span
                      data-testid="decision-card-screening-status"
                      className={`badge mt-1 ${screeningClass(candidate.screeningCallStatus)} print:border print:border-ink-300`}
                    >
                      <Phone size={12} />
                      {screeningLabel(candidate.screeningCallStatus)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <span
                    data-testid="decision-card-match"
                    className="badge bg-primary-50 text-primary-700 print:border print:border-ink-400"
                  >
                    {t('overallMatch')}: {t('matchScore', { score: candidate.effectiveOverallMatch })}
                  </span>
                  {candidate.effectiveOverallMatch !== candidate.aiOverallMatch && (
                    <span
                      data-testid="decision-card-original-match"
                      className="badge bg-ink-100 text-ink-600 print:border print:border-ink-300"
                    >
                      {t('originalAiMatch')}: {t('matchScore', { score: candidate.aiOverallMatch })}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-3.5 space-y-3.5 print:mt-2.5 print:space-y-2.5">
                <div>
                  <span
                    data-testid="decision-card-recommendation"
                    data-recommendation={candidate.recommendation}
                    className={`badge ${recommendationClass(candidate.recommendation)} print:border print:border-ink-400`}
                  >
                    <ShieldCheck size={14} />
                    {recommendationLabel(candidate.recommendation)}
                  </span>
                  <p
                    data-testid="decision-card-summary"
                    className="mt-2 text-sm leading-relaxed text-ink-700"
                  >
                    {candidate.recommendationSummary}
                  </p>
                </div>

                <div>
                  <h3
                    data-testid="decision-card-verified-skills"
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-600"
                  >
                    <CheckCircle2 size={14} className="text-green-600" />
                    {t('verifiedSkills')}
                  </h3>
                  {candidate.verifiedSkills.length > 0 ? (
                    <ul className="mt-1.5 flex flex-wrap gap-1.5">
                      {candidate.verifiedSkills.map((skill, idx) => (
                        <li
                          key={`${skill}-${idx}`}
                          data-testid="decision-card-verified-skill"
                          className="badge bg-green-50 text-green-700 print:border print:border-ink-300"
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
                    <ShieldAlert size={14} className="text-amber-600" />
                    {t('openRisks')}
                  </h3>
                  {candidate.openRisks.length > 0 ? (
                    <ul className="mt-1.5 list-inside list-disc space-y-1 text-sm text-amber-800 print:text-ink-900">
                      {candidate.openRisks.map((risk, idx) => (
                        <li key={`${risk}-${idx}`} data-testid="decision-card-open-risk">
                          {risk}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-xs text-ink-400">{t('noOpenRisks')}</p>
                  )}
                </div>

                {candidate.hrNotes && candidate.hrNotes.trim().length > 0 && (
                  <div>
                    <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-600">
                      <ClipboardList size={14} />
                      {t('callNotes')}
                    </h3>
                    <p
                      data-testid="decision-card-hr-notes"
                      className="mt-1.5 whitespace-pre-wrap rounded-xl bg-ink-50 p-3 text-sm leading-relaxed text-ink-700 print:bg-white print:border print:border-ink-200"
                    >
                      {candidate.hrNotes}
                    </p>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>

        {data.aiDisclosure && (
          <footer
            data-testid="shortlist-ai-disclosure"
            className="rounded-2xl border border-ink-200 bg-white p-4 text-center text-xs leading-relaxed text-ink-500 print:border-ink-300 print:bg-white print:text-ink-700"
          >
            <p>{t('shortlistAiDisclosureFooter')}</p>
          </footer>
        )}
      </main>
    </div>
  )
}