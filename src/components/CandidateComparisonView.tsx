'use client'

import { Fragment, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  ChevronDown,
  ChevronUp,
  Columns3,
  FileText,
  Phone,
  Quote,
  ShieldAlert,
} from 'lucide-react'
import AppShell from './AppShell'
import { useTranslate } from '@/context/I18nContext'
import { Link } from '@/shared/i18n'
import type {
  ComparisonCandidate,
  ComparisonCell,
  ComparisonCriterion,
  EvidenceLevel,
  ScreeningCallStatus,
} from '@/lib/comparison'

interface Props {
  email: string | null
  jobId: string
  jobTitle: string
  criteria: ComparisonCriterion[]
  candidates: ComparisonCandidate[]
  selectionValid: boolean
}

const EVIDENCE_STYLES: Record<EvidenceLevel, { badge: string; dot: string }> = {
  Demonstrated: { badge: 'bg-emerald-50 text-emerald-700 border border-emerald-200', dot: 'bg-emerald-500' },
  Claimed: { badge: 'bg-amber-50 text-amber-700 border border-amber-200', dot: 'bg-amber-500' },
  'Not found': { badge: 'bg-rose-50 text-rose-700 border border-rose-200', dot: 'bg-rose-500' },
}

const SCREENING_STYLES: Record<ScreeningCallStatus, string> = {
  not_started: 'bg-ink-100 text-ink-600',
  in_progress: 'bg-amber-50 text-amber-700',
  completed: 'bg-green-50 text-green-700',
}

export default function CandidateComparisonView({ email, jobId, jobTitle, criteria, candidates, selectionValid }: Props) {
  const t = useTranslate()
  const [openQuotes, setOpenQuotes] = useState<Record<string, boolean>>({})

  const toggleQuote = (key: string) => setOpenQuotes((prev) => ({ ...prev, [key]: !prev[key] }))

  const evidenceLabel = (level: EvidenceLevel): string => {
    if (level === 'Demonstrated') return t('evidenceLevelDemonstrated')
    if (level === 'Claimed') return t('evidenceLevelClaimed')
    return t('evidenceLevelNotFound')
  }

  const screeningLabel = (status: ScreeningCallStatus): string => {
    if (status === 'in_progress') return t('screeningCallInProgress')
    if (status === 'completed') return t('screeningCallCompleted')
    return t('screeningCallNotStarted')
  }

  const gridStyle = {
    gridTemplateColumns: `minmax(200px, 240px) repeat(${Math.max(candidates.length, 1)}, minmax(230px, 1fr))`,
  }

  const cellFor = (candidate: ComparisonCandidate, criterion: ComparisonCriterion): ComparisonCell =>
    candidate.cells[criterion.id] ?? {
      criterionId: criterion.id,
      evidenceLevel: 'Not found',
      verbatimQuote: null,
      rationale: '',
    }

  return (
    <AppShell email={email}>
      <div className="workspace-page">
        <div className="mx-auto w-full max-w-6xl">
          <div className="flex flex-col gap-3">
            <Link
              href={`/workspace/jobs/${jobId}`}
              className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-ink-500 hover:text-primary-600"
            >
              <ArrowLeft size={14} className="rtl:rotate-180" />
              {t('compareBackToJob')}
            </Link>

            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary-200 bg-primary-50 text-primary-600">
                  <Columns3 size={17} />
                </span>
                <h1 className="workspace-heading truncate">{t('compareTitle')}</h1>
              </div>
              <p className="workspace-description">{t('compareSubtitle')}</p>
              <p className="text-xs text-ink-500">{jobTitle}</p>
            </div>
          </div>

          {!selectionValid ? (
            <section
              data-testid="compare-empty"
              className="card mt-5 flex flex-col items-center gap-3 px-4 py-12 text-center"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-primary-200 bg-primary-50 text-primary-600">
                <Columns3 size={22} />
              </span>
              <h2 className="text-sm font-semibold text-ink-900">{t('compareEmptyTitle')}</h2>
              <p className="max-w-md text-xs leading-relaxed text-ink-500">{t('compareInvalidSelection')}</p>
              <Link href={`/workspace/jobs/${jobId}`} className="btn-primary mt-1">
                <ArrowLeft size={16} className="rtl:rotate-180" />
                {t('compareBackToJob')}
              </Link>
            </section>
          ) : (
            <section data-testid="compare-matrix" className="card mt-5 overflow-hidden">
              <div className="sleek-scrollbar overflow-auto">
                <div className="grid min-w-full" style={gridStyle}>
                  {/* Header row */}
                  <div
                    data-testid="compare-criterion-header"
                    className="sticky start-0 top-0 z-30 flex flex-col justify-end gap-1 border-b border-e border-ink-200 bg-ink-50 p-3 text-start"
                  >
                    <span className="text-xs font-semibold uppercase tracking-[.12em] text-ink-500">
                      {t('compareCriterionColumn')}
                    </span>
                    <span className="text-[11px] text-ink-400">
                      {t('criteriaCount', { count: criteria.length })}
                    </span>
                  </div>

                  {candidates.map((candidate) => (
                    <header
                      key={candidate.id}
                      data-testid="compare-candidate-header"
                      className="sticky top-0 z-20 flex flex-col gap-2 border-b border-e border-ink-200 bg-ink-50 p-3 text-start"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="badge bg-primary-600 text-white">
                          <Award size={13} />
                          {t('rankLabel', { rank: candidate.rank })}
                        </span>
                        <span
                          data-testid="compare-overall-match"
                          className="badge bg-primary-50 text-primary-700"
                        >
                          {t('compareOverallMatch')}: {t('matchScore', { score: candidate.overallMatch })}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink-900">
                          {t('compareCandidateLabel', { label: candidate.label })}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-ink-500">
                          <FileText size={12} className="shrink-0" />
                          <span className="truncate">{candidate.fileName}</span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          data-testid="compare-open-risk"
                          className="badge bg-amber-50 text-amber-700"
                          title={t('compareOpenRisk')}
                        >
                          <ShieldAlert size={12} />
                          {t('compareOpenRisk')}: {candidate.openRiskCount}
                        </span>
                        <span
                          data-testid="compare-screening-call"
                          className={`badge ${SCREENING_STYLES[candidate.screeningCallStatus]}`}
                        >
                          <Phone size={12} />
                          {screeningLabel(candidate.screeningCallStatus)}
                        </span>
                      </div>

                      {candidate.missingMustHaves.length > 0 && (
                        <span
                          data-testid="compare-missing-must-have"
                          className="badge bg-rose-50 text-rose-700"
                        >
                          <AlertTriangle size={12} />
                          {t('missingMustHavesCount', { count: candidate.missingMustHaves.length })}
                        </span>
                      )}
                    </header>
                  ))}

                  {/* Criterion rows */}
                  {criteria.map((criterion) => (
                    <Fragment key={criterion.id}>
                      <div
                        data-testid="compare-criterion-cell"
                        className="sticky start-0 z-10 flex flex-col gap-1.5 border-b border-e border-ink-200 bg-white p-3 text-start"
                      >
                        <span className="text-sm font-medium text-ink-900">{criterion.name}</span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`badge ${
                              criterion.requirementType === 'must_have'
                                ? 'bg-primary-50 text-primary-700'
                                : 'bg-ink-100 text-ink-600'
                            }`}
                          >
                            {criterion.requirementType === 'must_have' ? t('mustHave') : t('niceToHave')}
                          </span>
                          <span className="badge bg-ink-50 text-ink-500">
                            {t('compareWeightLabel')}: {criterion.weight}
                          </span>
                        </div>
                      </div>

                      {candidates.map((candidate) => {
                        const cell = cellFor(candidate, criterion)
                        const quoteKey = `${candidate.id}:${criterion.id}`
                        const isOpen = Boolean(openQuotes[quoteKey])
                        const style = EVIDENCE_STYLES[cell.evidenceLevel]
                        return (
                          <div
                            key={`${candidate.id}:${criterion.id}`}
                            data-testid="compare-cell"
                            className="flex flex-col gap-2 border-b border-e border-ink-200 bg-white p-3 text-start"
                          >
                            <div className="flex items-center gap-2">
                              <span
                                data-testid="compare-evidence"
                                data-level={cell.evidenceLevel}
                                className={`badge ${style.badge}`}
                              >
                                <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                                {evidenceLabel(cell.evidenceLevel)}
                              </span>
                            </div>

                            {cell.verbatimQuote ? (
                              <div>
                                <button
                                  type="button"
                                  data-testid="compare-quote-toggle"
                                  onClick={() => toggleQuote(quoteKey)}
                                  aria-expanded={isOpen}
                                  className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-600 hover:text-primary-700"
                                >
                                  <Quote size={13} />
                                  {isOpen ? t('compareQuoteHide') : t('compareQuoteShow')}
                                  {isOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                                </button>
                                {isOpen && (
                                  <div
                                    data-testid="compare-quote"
                                    className="mt-2 rounded-lg border border-ink-200 bg-ink-50 p-2.5"
                                  >
                                    <blockquote className="flex items-start gap-1.5 text-xs italic leading-relaxed text-ink-700">
                                      <Quote size={12} className="mt-0.5 shrink-0" />
                                      <span>{cell.verbatimQuote}</span>
                                    </blockquote>
                                    {cell.rationale && (
                                      <p className="mt-2 text-[11px] leading-relaxed text-ink-500">
                                        <span className="font-semibold text-ink-600">
                                          {t('compareRationaleLabel')}:{' '}
                                        </span>
                                        {cell.rationale}
                                      </p>
                                    )}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span className="text-[11px] text-ink-400">{t('compareNoQuote')}</span>
                            )}
                          </div>
                        )
                      })}
                    </Fragment>
                  ))}
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </AppShell>
  )
}