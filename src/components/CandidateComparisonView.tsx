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
  Demonstrated: {
    badge: 'bg-[var(--color-success-wash)] text-[var(--color-success)]',
    dot: 'bg-[var(--color-success)]',
  },
  Claimed: {
    badge: 'bg-[var(--color-warning-wash)] text-[var(--color-warning)]',
    dot: 'bg-[var(--color-warning)]',
  },
  'Not found': {
    badge: 'bg-[var(--color-error-wash)] text-[var(--color-error)]',
    dot: 'bg-[var(--color-error)]',
  },
}

const SCREENING_STYLES: Record<ScreeningCallStatus, string> = {
  not_started: 'bg-[var(--color-paper-2)] text-[var(--color-ink-2)]',
  in_progress: 'bg-[var(--color-warning-wash)] text-[var(--color-warning)]',
  completed: 'bg-[var(--color-success-wash)] text-[var(--color-success)]',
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
    <AppShell email={email} jobTitle={jobTitle}>
      <div className="workspace-page">
        <div className="mx-auto w-full max-w-6xl">
          <div className="flex flex-col gap-3">
            <Link
              href={`/workspace/jobs/${jobId}`}
              className="inline-flex min-h-11 w-fit items-center gap-1.5 text-xs font-medium text-[var(--color-muted)] transition-[color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--color-accent)]"
            >
              <ArrowLeft size={14} className="rtl:-scale-x-100" />
              {t('compareBackToJob')}
            </Link>

            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-accent)]">
                  <Columns3 size={17} />
                </span>
                <h1 className="workspace-heading truncate">{t('compareTitle')}</h1>
              </div>
              <p className="workspace-description">{t('compareSubtitle')}</p>
              <p className="text-xs text-[var(--color-muted)]">{jobTitle}</p>
            </div>
          </div>

          {!selectionValid ? (
            <section
              data-testid="compare-empty"
              className="card mt-5 flex flex-col items-center gap-3 px-4 py-12 text-center"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-accent)]">
                <Columns3 size={22} />
              </span>
              <h2 className="text-sm font-semibold text-[var(--color-ink)]">{t('compareEmptyTitle')}</h2>
              <p className="max-w-md text-xs leading-relaxed text-[var(--color-muted)]">{t('compareInvalidSelection')}</p>
              <Link href={`/workspace/jobs/${jobId}`} className="btn-primary mt-1">
                <ArrowLeft size={16} className="rtl:-scale-x-100" />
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
                    className="sticky start-0 top-0 z-30 flex flex-col justify-end gap-1 border-b border-e border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3 text-start"
                  >
                    <span className="text-xs font-medium text-[var(--color-ink-2)]">
                      {t('compareCriterionColumn')}
                    </span>
                    <span className="text-[11px] text-[var(--color-muted)] tabular-nums">
                      {t('criteriaCount', { count: criteria.length })}
                    </span>
                  </div>

                  {candidates.map((candidate) => (
                    <header
                      key={candidate.id}
                      data-testid="compare-candidate-header"
                      className="sticky top-0 z-20 flex flex-col gap-2 border-b border-e border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3 text-start"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="badge bg-[var(--color-accent)] text-[var(--color-accent-ink)] tabular-nums">
                          <Award size={13} />
                          {t('rankLabel', { rank: candidate.rank })}
                        </span>
                        <span
                          data-testid="compare-overall-match"
                          className="badge bg-[var(--color-accent-wash)] text-[var(--color-accent-deep)] tabular-nums"
                        >
                          {t('compareOverallMatch')}: {t('matchScore', { score: candidate.overallMatch })}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--color-ink)]">
                          {t('compareCandidateLabel', { label: candidate.label })}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-[var(--color-muted)]">
                          <FileText size={12} className="shrink-0" />
                          <span className="truncate">{candidate.fileName}</span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          data-testid="compare-open-risk"
                          className="badge bg-[var(--color-warning-wash)] text-[var(--color-warning)] tabular-nums"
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
                          className="badge bg-[var(--color-error-wash)] text-[var(--color-error)] tabular-nums"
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
                        className="sticky start-0 z-10 flex flex-col gap-1.5 border-b border-e border-[var(--color-rule)] bg-[var(--color-paper)] p-3 text-start"
                      >
                        <span className="text-sm font-medium text-[var(--color-ink)]">{criterion.name}</span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`badge ${
                              criterion.requirementType === 'must_have'
                                ? 'bg-[var(--color-accent-wash)] text-[var(--color-accent-deep)]'
                                : 'bg-[var(--color-paper-2)] text-[var(--color-ink-2)]'
                            }`}
                          >
                            {criterion.requirementType === 'must_have' ? t('mustHave') : t('niceToHave')}
                          </span>
                          <span className="badge bg-[var(--color-paper-2)] text-[var(--color-muted)] tabular-nums">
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
                            className="flex flex-col gap-2 border-b border-e border-[var(--color-rule)] bg-[var(--color-paper)] p-3 text-start"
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
                                  className="inline-flex min-h-11 items-center gap-1.5 text-xs font-medium text-[var(--color-accent)] transition-[color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--color-accent-deep)]"
                                >
                                  <Quote size={13} />
                                  {isOpen ? t('compareQuoteHide') : t('compareQuoteShow')}
                                  {isOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                                </button>
                                {isOpen && (
                                  <div
                                    data-testid="compare-quote"
                                    className="mt-2 rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-2.5"
                                  >
                                    <blockquote className="flex items-start gap-1.5 text-xs italic leading-relaxed text-[var(--color-ink-2)]">
                                      <Quote size={12} className="mt-0.5 shrink-0" />
                                      <span>{cell.verbatimQuote}</span>
                                    </blockquote>
                                    {cell.rationale && (
                                      <p className="mt-2 text-[11px] leading-relaxed text-[var(--color-muted)]">
                                        <span className="font-medium text-[var(--color-ink-2)]">
                                          {t('compareRationaleLabel')}:{' '}
                                        </span>
                                        {cell.rationale}
                                      </p>
                                    )}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span className="text-[11px] text-[var(--color-muted)]">{t('compareNoQuote')}</span>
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