import { NextResponse } from 'next/server'
import { and, eq } from 'drizzle-orm'
import { db } from '@/db'
import { candidateAssessments, candidates } from '@/db/schema'
import { evaluateBlindCv, type EvaluatorCriterionInput } from '@/lib/ai/cv-evaluator'
import { classifyAiFailure, type AiFailureKind } from '@/lib/ai/provider'
import { serializeCandidate } from '@/lib/candidates'
import { loadLatestMatrix, loadOwnedJob, requireUser } from '@/lib/jobs'
import { loadOwnedCandidate } from '@/lib/screening'

export const runtime = 'nodejs'

const FAILURE_CODES: Record<Exclude<AiFailureKind, 'unknown'>, string> = {
  daily_quota: 'ai_quota_exhausted',
  rate_limit: 'ai_rate_limited',
  timeout: 'ai_timeout',
  unavailable: 'ai_unavailable',
}

function failureCode(error: unknown): string {
  const kind = classifyAiFailure(error)
  return kind === 'unknown' ? 'evaluation_failed' : FAILURE_CODES[kind]
}

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ jobId: string; candidateId: string }> },
) {
  const user = await requireUser()
  if (!user) return NextResponse.json({ ok: false, error: 'unauthenticated' }, { status: 401 })

  const { jobId, candidateId } = await params
  const job = await loadOwnedJob(jobId, user.id)
  if (!job) return NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 })

  const candidate = await loadOwnedCandidate(jobId, candidateId, user.id)
  if (!candidate) return NextResponse.json({ ok: false, error: 'candidate_not_found' }, { status: 404 })

  const latest = await loadLatestMatrix(jobId, user.id)
  if (!latest || !latest.matrix.isApproved) {
    return NextResponse.json({ ok: false, error: 'matrix_not_approved' }, { status: 400 })
  }

  if (candidate.isDuplicate) {
    return NextResponse.json({ ok: false, error: 'duplicate_candidate' }, { status: 400 })
  }
  // A candidate is evaluable once it has blind-screened text. This also lets a
  // previously errored (but screened) candidate be retried after a transient
  // provider failure, instead of being permanently stuck in the error state.
  if (!candidate.blindText) {
    return NextResponse.json({ ok: false, error: 'candidate_not_screened' }, { status: 400 })
  }

  const criterionInputs: EvaluatorCriterionInput[] = latest.criteria.map((criterion) => ({
    id: criterion.id,
    name: criterion.name,
    requirementType: criterion.requirementType,
    weight: criterion.weight,
    expectedLevel: criterion.expectedLevel,
  }))

  const [analyzing] = await db
    .update(candidates)
    .set({ status: 'analyzing', errorCode: null, errorMessage: null, updatedAt: new Date() })
    .where(and(eq(candidates.id, candidateId), eq(candidates.workspaceId, user.id)))
    .returning()

  try {
    const outcome = await evaluateBlindCv({
      blindText: candidate.blindText,
      jobTitle: job.title,
      jdText: job.jdText,
      uiLanguage: job.uiLanguage,
      criteria: criterionInputs,
    })

    const assessment = await db.transaction(async (tx) => {
      const [saved] = await tx
        .insert(candidateAssessments)
        .values({
          candidateId,
          jobId,
          workspaceId: user.id,
          matrixId: latest.matrix.id,
          matrixVersion: latest.matrix.version,
          aiOverallMatch: outcome.aiOverallMatch,
          effectiveOverallMatch: outcome.effectiveOverallMatch,
          fairnessRationale: outcome.fairnessRationale,
          strengths: outcome.strengths,
          claimedItems: outcome.claimedItems,
          missingMustHaves: outcome.missingMustHaves,
          criterionResults: outcome.criterionResults,
        })
        .onConflictDoUpdate({
          target: candidateAssessments.candidateId,
          set: {
            matrixId: latest.matrix.id,
            matrixVersion: latest.matrix.version,
            aiOverallMatch: outcome.aiOverallMatch,
            effectiveOverallMatch: outcome.effectiveOverallMatch,
            fairnessRationale: outcome.fairnessRationale,
            strengths: outcome.strengths,
            claimedItems: outcome.claimedItems,
            missingMustHaves: outcome.missingMustHaves,
            criterionResults: outcome.criterionResults,
            updatedAt: new Date(),
          },
        })
        .returning()

      const [done] = await tx
        .update(candidates)
        .set({ status: 'done', errorCode: null, errorMessage: null, updatedAt: new Date() })
        .where(and(eq(candidates.id, candidateId), eq(candidates.workspaceId, user.id)))
        .returning()

      return { assessment: saved, candidate: done ?? analyzing }
    })

    return NextResponse.json({
      ok: true,
      candidate: serializeCandidate(assessment.candidate, assessment.assessment),
      assessment: assessment.assessment,
    })
  } catch (error) {
    const code = failureCode(error)
    const [failed] = await db
      .update(candidates)
      .set({
        status: 'error',
        errorCode: code,
        errorMessage: 'Could not evaluate this CV. Please try again.',
        updatedAt: new Date(),
      })
      .where(and(eq(candidates.id, candidateId), eq(candidates.workspaceId, user.id)))
      .returning()

    return NextResponse.json(
      { ok: false, error: code, candidate: serializeCandidate(failed ?? analyzing) },
      { status: 502 },
    )
  }
}