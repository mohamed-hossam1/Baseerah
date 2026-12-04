import { notFound, redirect } from 'next/navigation'
import { loadRankedCandidates } from '@/lib/candidates'
import { loadLatestMatrix, loadOwnedJob, requireUser } from '@/lib/jobs'
import { loadScreeningCallStatusMap } from '@/lib/screening'
import { hasLocale } from '@/lib/i18n'
import {
  canCompare,
  columnLetter,
  countOpenRisk,
  parseCandidateIds,
  resolveScreeningCallStatus,
  type ComparisonCandidate,
  type ComparisonCell,
  type ComparisonCriterion,
} from '@/lib/comparison'
import CandidateComparisonView from '@/components/CandidateComparisonView'

export default async function ComparePage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string; jobId: string }>
  searchParams: Promise<{ candidates?: string | string[] }>
}) {
  const { lang, jobId } = await params
  const user = await requireUser()
  if (!user) redirect(`/${hasLocale(lang) ? lang : 'ar'}/signin`)

  // Strict workspace isolation: a job is only ever loaded for its owner.
  const job = await loadOwnedJob(jobId, user.id)
  if (!job) notFound()

  const query = await searchParams
  const rawCandidates = Array.isArray(query.candidates) ? query.candidates.join(',') : query.candidates
  const selectedIds = parseCandidateIds(rawCandidates)

  const [ranked, latest, screeningStatus] = await Promise.all([
    loadRankedCandidates(jobId, user.id),
    loadLatestMatrix(jobId, user.id),
    loadScreeningCallStatusMap(jobId, user.id),
  ])

  // Only an approved Evaluation Matrix is used for the comparison.
  const approved = latest && latest.matrix.isApproved ? latest : null
  const criteria: ComparisonCriterion[] = approved
    ? approved.criteria.map((criterion) => ({
        id: criterion.id,
        name: criterion.name,
        requirementType: criterion.requirementType,
        weight: criterion.weight,
        expectedLevel: criterion.expectedLevel,
      }))
    : []

  // Global rank among all evaluated candidates (1 = best effective overall match).
  // loadRankedCandidates already returns evaluated candidates first, sorted by
  // effective overall match descending, so a simple counter yields the rank.
  const rankById = new Map<string, number>()
  let rankCounter = 0
  for (const entry of ranked) {
    if (entry.assessment) {
      rankCounter += 1
      rankById.set(entry.candidate.id, rankCounter)
    }
  }

  const evaluatedById = new Map(
    ranked.filter((entry) => entry.assessment !== null).map((entry) => [entry.candidate.id, entry] as const),
  )

  // Keep only selected ids that map to an evaluated candidate, ordered best-first.
  const selectedEvaluated = selectedIds
    .map((id) => evaluatedById.get(id))
    .filter((entry): entry is NonNullable<typeof entry> => entry !== undefined)
    .sort((a, b) => (rankById.get(a.candidate.id) ?? 0) - (rankById.get(b.candidate.id) ?? 0))

  const comparisonCandidates: ComparisonCandidate[] = selectedEvaluated.map((entry, index) => {
    const assessment = entry.assessment!
    const cells: Record<string, ComparisonCell> = {}
    for (const result of assessment.criterionResults) {
      cells[result.criterionId] = {
        criterionId: result.criterionId,
        evidenceLevel: result.effectiveEvidenceLevel,
        verbatimQuote: result.verbatimQuote,
        rationale: result.rationale,
      }
    }
    return {
      id: entry.candidate.id,
      rank: rankById.get(entry.candidate.id) ?? index + 1,
      label: columnLetter(index),
      fileName: entry.candidate.fileName,
      overallMatch: assessment.effectiveOverallMatch,
      missingMustHaves: assessment.missingMustHaves ?? [],
      openRiskCount: countOpenRisk(assessment),
      screeningCallStatus: resolveScreeningCallStatus(entry.candidate.id, screeningStatus),
      cells,
    }
  })

  // A safe, valid comparison needs an approved matrix and 2–4 matched candidates.
  const selectionValid = criteria.length > 0 && canCompare(comparisonCandidates.length)

  return (
    <CandidateComparisonView
      email={user.email ?? null}
      jobId={job.id}
      jobTitle={job.title}
      criteria={criteria}
      candidates={comparisonCandidates}
      selectionValid={selectionValid}
    />
  )
}