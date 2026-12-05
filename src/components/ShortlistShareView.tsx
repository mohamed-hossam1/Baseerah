'use client'

import { useState } from 'react'
import {
  AlertTriangle,
  Award,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileCheck2,
  FileText,
  Link2,
  Mail,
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
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [previewOpen, setPreviewOpen] = useState<Record<string, boolean>>({})

  const copyToClipboard = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current))
      }, 1800)
    } catch {
      // Best-effort clipboard copy
    }
  }

  if (!data || data.shortlistedCount === 0 || data.candidates.length === 0) {
    return (
      <div
        data-testid="shortlist-share-view"
        className="flex min-h-[100dvh] flex-col bg-[var(--color-paper-2)] print:min-h-0 print:bg-white"
      >
        <header className="border-b border-[var(--color-graphite-2)] bg-[var(--color-graphite)] px-5 py-4 print:hidden">
          <Brand light />
        </header>
        <main className="flex flex-1 items-center justify-center p-5 print:p-0">
          <section
            data-testid="shortlist-invalid-token"
            className="card w-full max-w-md p-6 text-center print:border print:border-black/20 print:shadow-none"
          >
            <div className="flex items-center justify-center gap-2.5">
              <AlertTriangle size={20} className="shrink-0 text-[var(--color-warning)]" />
              <h1 className="max-w-none text-center text-xl font-semibold text-[var(--color-ink)]">{t('shortlistInvalidTitle')}</h1>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-2)]">{t('shortlistInvalidDesc')}</p>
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
    if (rec === 'nominate') return 'bg-[var(--color-success-wash)] text-[var(--color-success)] print:border print:border-black/20'
    if (rec === 'hold') return 'bg-[var(--color-warning-wash)] text-[var(--color-warning)] print:border print:border-black/20'
    return 'bg-[var(--color-error-wash)] text-[var(--color-error)] print:border print:border-black/20'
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
    <div
      data-testid="shortlist-share-view"
      className="flex min-h-[100dvh] flex-col bg-[var(--color-paper-2)] print:min-h-0 print:bg-white"
    >
      <header className="border-b border-[var(--color-graphite-2)] bg-[var(--color-graphite)] px-4 py-4 sm:px-6 print:hidden">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3">
          <Brand light />
          <button
            type="button"
            data-testid="print-shortlist"
            onClick={() => window.print()}
            className="btn-secondary min-h-11 border-[var(--color-graphite-2)] bg-[var(--color-graphite-2)] px-3.5 py-1.5 text-xs text-[var(--color-graphite-ink)] transition-[background-color,border-color,color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:border-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-[var(--color-accent-ink)] print:hidden"
          >
            <Printer size={15} />
            {t('printShortlist')}
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 space-y-5 p-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:p-6 print:max-w-none print:space-y-4 print:p-0">
        <section className="card p-5 sm:p-6 print:border print:border-black/20 print:p-4 print:shadow-none">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-xs font-medium text-[var(--color-muted)]">{t('shortlistTitle')}</p>
              <h1 className="mt-1.5 text-xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-2xl">
                {data.jobTitle}
              </h1>
            </div>
            <div className="shrink-0">
              <span
                data-testid="shortlist-count"
                className="badge bg-[var(--color-accent-wash)] text-[var(--color-accent-deep)] tabular-nums"
              >
                <FileCheck2 size={14} />
                {t('shortlistedCount', { count: data.shortlistedCount })}
              </span>
            </div>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-2)]">{t('shortlistSubtitle')}</p>
        </section>

        <div className="space-y-4 print:space-y-3">
          {data.candidates.map((candidate) => {
            const hasContact =
              Boolean(candidate.contact.email) ||
              Boolean(candidate.contact.phone) ||
              Boolean(candidate.contact.linkedin)
            const isPdf = candidate.mimeType.includes('pdf')
            const isPreviewing = Boolean(previewOpen[candidate.candidateId])

            return (
              <article
                key={candidate.rank}
                data-testid="decision-card"
                data-rank={candidate.rank}
                className="card break-inside-avoid p-4 sm:p-5 print:break-inside-avoid print:border print:border-black/20 print:p-4 print:shadow-none"
              >
                <div className="flex flex-col gap-3 border-b border-[var(--color-rule)] pb-3.5 sm:flex-row sm:items-start sm:justify-between print:flex-row print:border-black/20 print:pb-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      data-testid="decision-card-rank"
                      className="badge shrink-0 bg-[var(--color-accent)] text-[var(--color-accent-ink)] tabular-nums print:border print:border-black/40 print:bg-white print:text-black"
                    >
                      <Award size={14} />
                      {t('rankLabel', { rank: candidate.rank })}
                    </span>
                    <div className="min-w-0">
                      <h2
                        data-testid="decision-card-label"
                        className="truncate text-base font-semibold text-[var(--color-ink)]"
                      >
                        {t('compareCandidateLabel', { label: candidate.anonymizedLabel })}
                      </h2>
                      {candidate.contact.name && (
                        <p className="mt-0.5 truncate text-sm font-medium text-[var(--color-ink-2)]">
                          {candidate.contact.name}
                        </p>
                      )}
                      <span
                        data-testid="decision-card-screening-status"
                        className={`badge mt-1 ${screeningClass(candidate.screeningCallStatus)} print:border print:border-black/20`}
                      >
                        <Phone size={12} />
                        {screeningLabel(candidate.screeningCallStatus)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <span
                      data-testid="decision-card-match"
                      className="badge bg-[var(--color-accent-wash)] text-[var(--color-accent-deep)] tabular-nums print:border print:border-black/20"
                    >
                      {t('overallMatch')}: {t('matchScore', { score: candidate.effectiveOverallMatch })}
                    </span>
                    {candidate.effectiveOverallMatch !== candidate.aiOverallMatch && (
                      <span
                        data-testid="decision-card-original-match"
                        className="badge bg-[var(--color-paper-2)] text-[var(--color-ink-2)] tabular-nums print:border print:border-black/20"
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
                      className={`badge ${recommendationClass(candidate.recommendation)}`}
                    >
                      <ShieldCheck size={14} />
                      {recommendationLabel(candidate.recommendation)}
                    </span>
                    <p
                      data-testid="decision-card-summary"
                      className="mt-2 text-sm leading-relaxed text-[var(--color-ink-2)]"
                    >
                      {candidate.recommendationSummary}
                    </p>
                  </div>

                  <div className="border-t border-[var(--color-rule)] pt-3.5 print:border-black/20">
                    <h3 className="text-xs font-semibold text-[var(--color-ink-2)]">{t('shortlistContactTitle')}</h3>
                    {hasContact ? (
                      <div className="mt-2 flex flex-col gap-1.5 text-sm text-[var(--color-ink)] sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4">
                        {candidate.contact.email && (
                          <div className="flex min-w-0 items-center gap-1">
                            <Mail size={14} strokeWidth={1.8} className="shrink-0 text-[var(--color-muted)] print:hidden" />
                            <a
                              href={`mailto:${candidate.contact.email}`}
                              className="min-h-11 truncate py-2 font-medium text-[var(--color-accent-deep)] underline-offset-2 hover:underline"
                              dir="ltr"
                            >
                              {candidate.contact.email}
                            </a>
                            <button
                              type="button"
                              onClick={() =>
                                copyToClipboard(
                                  `${candidate.candidateId}:email`,
                                  candidate.contact.email ?? '',
                                )
                              }
                              aria-label={t('copy')}
                              title={t('copy')}
                              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-[var(--radius-input)] text-[var(--color-muted)] transition-[background-color,color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-[var(--color-paper-3)] hover:text-[var(--color-ink)] print:hidden"
                            >
                              {copiedKey === `${candidate.candidateId}:email` ? (
                                <Check size={14} className="text-[var(--color-success)]" />
                              ) : (
                                <Copy size={14} />
                              )}
                            </button>
                          </div>
                        )}

                        {candidate.contact.phone && (
                          <div className="flex min-w-0 items-center gap-1">
                            <Phone size={14} strokeWidth={1.8} className="shrink-0 text-[var(--color-muted)] print:hidden" />
                            <a
                              href={`tel:${candidate.contact.phone}`}
                              className="min-h-11 truncate py-2 font-medium text-[var(--color-accent-deep)] tabular-nums underline-offset-2 hover:underline"
                              dir="ltr"
                            >
                              {candidate.contact.phone}
                            </a>
                            <button
                              type="button"
                              onClick={() =>
                                copyToClipboard(
                                  `${candidate.candidateId}:phone`,
                                  candidate.contact.phone ?? '',
                                )
                              }
                              aria-label={t('copy')}
                              title={t('copy')}
                              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-[var(--radius-input)] text-[var(--color-muted)] transition-[background-color,color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-[var(--color-paper-3)] hover:text-[var(--color-ink)] print:hidden"
                            >
                              {copiedKey === `${candidate.candidateId}:phone` ? (
                                <Check size={14} className="text-[var(--color-success)]" />
                              ) : (
                                <Copy size={14} />
                              )}
                            </button>
                          </div>
                        )}

                        {candidate.contact.linkedin && (
                          <a
                            href={candidate.contact.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-11 items-center gap-1.5 py-2 font-medium text-[var(--color-accent-deep)] underline-offset-2 hover:underline"
                            dir="ltr"
                          >
                            <Link2 size={14} strokeWidth={1.8} className="shrink-0 text-[var(--color-muted)] print:hidden" />
                            {t('shortlistLinkedinLabel')}
                            <ExternalLink size={12} className="shrink-0 rtl:-scale-x-100 print:hidden" />
                          </a>
                        )}
                      </div>
                    ) : (
                      <p className="mt-1 text-xs text-[var(--color-muted)]">{t('shortlistNoContact')}</p>
                    )}
                  </div>

                  <div className="print:hidden">
                    <div className="flex flex-col gap-2 border-t border-[var(--color-rule)] pt-3.5 sm:flex-row sm:items-center sm:justify-between">
                      <span className="inline-flex min-w-0 items-center gap-2 text-xs font-medium text-[var(--color-ink-2)]">
                        <FileText size={15} strokeWidth={1.8} className="shrink-0 text-[var(--color-muted)]" />
                        <span className="truncate">{candidate.fileName}</span>
                      </span>
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <a
                          href={candidate.cvUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary min-h-11 px-3 py-1 text-xs"
                        >
                          <Eye size={14} />
                          {t('viewCv')}
                        </a>
                        {isPdf && (
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewOpen((prev) => ({
                                ...prev,
                                [candidate.candidateId]: !prev[candidate.candidateId],
                              }))
                            }
                            aria-expanded={isPreviewing}
                            className="btn-secondary min-h-11 px-3 py-1 text-xs"
                          >
                            {isPreviewing ? <EyeOff size={14} /> : <FileText size={14} />}
                            {isPreviewing ? t('hideCvPreview') : t('previewCv')}
                          </button>
                        )}
                        <a
                          href={`${candidate.cvUrl}?download=1`}
                          className="btn-secondary min-h-11 px-3 py-1 text-xs"
                        >
                          <Download size={14} className="rtl:-scale-x-100" />
                          {t('downloadCv')}
                        </a>
                      </div>
                    </div>
                    {isPdf && isPreviewing && (
                      <div className="mt-2 overflow-hidden rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)]">
                        <iframe
                          src={`${candidate.cvUrl}#toolbar=1&navpanes=0`}
                          title={`${t('viewCv')} — ${candidate.fileName}`}
                          className="h-[70vh] w-full border-0 bg-[var(--color-paper)]"
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <h3
                      data-testid="decision-card-verified-skills"
                      className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-ink-2)]"
                    >
                      <CheckCircle2 size={14} className="text-[var(--color-success)]" />
                      {t('verifiedSkills')}
                    </h3>
                    {candidate.verifiedSkills.length > 0 ? (
                      <ul className="mt-1.5 flex flex-wrap gap-1.5">
                        {candidate.verifiedSkills.map((skill, idx) => (
                          <li
                            key={`${skill}-${idx}`}
                            data-testid="decision-card-verified-skill"
                            className="badge bg-[var(--color-success-wash)] text-[var(--color-success)] print:border print:border-black/20"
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
                      <ShieldAlert size={14} className="text-[var(--color-warning)]" />
                      {t('openRisks')}
                    </h3>
                    {candidate.openRisks.length > 0 ? (
                      <ul className="mt-1.5 list-inside list-disc space-y-1 text-sm text-[var(--color-ink-2)] print:text-black">
                        {candidate.openRisks.map((risk, idx) => (
                          <li key={`${risk}-${idx}`} data-testid="decision-card-open-risk">
                            {risk}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1 text-xs text-[var(--color-muted)]">{t('noOpenRisks')}</p>
                    )}
                  </div>

                  {candidate.hrNotes && candidate.hrNotes.trim().length > 0 && (
                    <div>
                      <h3 className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-ink-2)]">
                        <ClipboardList size={14} />
                        {t('callNotes')}
                      </h3>
                      <p
                        data-testid="decision-card-hr-notes"
                        className="mt-1.5 whitespace-pre-wrap rounded-[var(--radius-input)] bg-[var(--color-paper-2)] p-3 text-sm leading-relaxed text-[var(--color-ink-2)] print:border print:border-black/20 print:bg-white print:text-black"
                      >
                        {candidate.hrNotes}
                      </p>
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </div>

        {data.aiDisclosure && (
          <footer
            data-testid="shortlist-ai-disclosure"
            className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-4 text-center text-xs leading-relaxed text-[var(--color-muted)] print:border-black/20 print:bg-white print:text-black"
          >
            <p className="mx-auto max-w-2xl text-center">{t('shortlistAiDisclosureFooter')}</p>
          </footer>
        )}
      </main>
    </div>
  )
}