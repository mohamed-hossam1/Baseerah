import { NextResponse } from 'next/server'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '@/db'
import { candidateAssessments, scoreOverrides, type EvidenceLevel } from '@/db/schema'
import { serializeCandidate, serializeAssessment } from '@/lib/candidates'
import {
  loadDecisionCard,
  refreshDecisionCardForCandidate,
  serializeDecisionCard,
} from '@/lib/decision-card-store'
import {
  loadCandidateAssessment,
  loadOwnedCandidate,
  loadOverrideCountMap,
  loadScreeningCall,
  serializeScoreOverride,
} from '@/lib/screening'
import {
  applyCriterionEvidenceOverride,
  applyOverallMatchOverride,
  findCriterionResult,
  validateOverrideReason,
  type OverrideAssessmentState,
} from '@/lib/overrides'
import { loadOwnedJob, requireUser } from '@/lib/jobs'

export const runtime = 'nodejs'

const bodySchema = z.object({
  targetType: z.enum(['overall_match', 'criterion_evidence']),
  newValue: z.union([z.number(), z.string()]),
  criterionId: z.string().min(1).optional(),
  reason: z.string().optional(),
})

const EVIDENCE_LEVELS: EvidenceLevel[] = ['Demonstrated', 'Claimed', 'Not found']

function toState(assessment: {
  aiOverallMatch: number
  effectiveOverallMatch: number
  criterionResults: NonNullable<typeof candidateAssessments.$inferSelect.criterionResults>
  missingMustHaves: string[]
}): OverrideAssessmentState {
  return {
    aiOverallMatch: assessment.aiOverallMatch,
    effectiveOverallMatch: assessment.effectiveOverallMatch,
    criterionResults: assessment.criterionResults ?? [],
    missingMustHaves: assessment.missingMustHaves ?? [],
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ jobId: string; candidateId: string }> },
) {
  const user = await requireUser()
  if (!user) return NextResponse.json({ ok: false, error: 'unauthenticated' }, { status: 401 })

  const { jobId, candidateId } = await params
  const job = await loadOwnedJob(jobId, user.id)
  if (!job) return NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 })

  const candidate = await loadOwnedCandidate(jobId, candidateId, user.id)
  if (!candidate) return NextResponse.json({ ok: false, error: 'candidate_not_found' }, { status: 404 })

  const assessment = await loadCandidateAssessment(candidateId, user.id)
  if (!assessment) return NextResponse.json({ ok: false, error: 'assessment_not_found' }, { status: 400 })

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_body' }, { status: 400 })
  }
  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ ok: false, error: 'invalid_body' }, { status: 400 })

  // A non-empty written reason is mandatory for every override.
  const reason = validateOverrideReason(parsed.data.reason)
  if (!reason) return NextResponse.json({ ok: false, error: 'reason_required' }, { status: 400 })

  const state = toState(assessment)
  const now = new Date()
  let nextState: OverrideAssessmentState
  let targetType: 'overall_match' | 'criterion_evidence'
  let criterionId: string | null = null
  let criterionName: string | null = null
  let previousValue: string
  let newValue: string

  if (parsed.data.targetType === 'overall_match') {
    const value = parsed.data.newValue
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 100) {
      return NextResponse.json({ ok: false, error: 'invalid_overall_match' }, { status: 400 })
    }
    targetType = 'overall_match'
    previousValue = String(state.effectiveOverallMatch)
    nextState = applyOverallMatchOverride(state, value)
    newValue = String(nextState.effectiveOverallMatch)
  } else {
    const value = parsed.data.newValue
    if (typeof value !== 'string' || !EVIDENCE_LEVELS.includes(value as EvidenceLevel)) {
      return NextResponse.json({ ok: false, error: 'invalid_evidence_level' }, { status: 400 })
    }
    const cid = parsed.data.criterionId
    if (!cid) return NextResponse.json({ ok: false, error: 'criterion_required' }, { status: 400 })
    const target = findCriterionResult(state, cid)
    if (!target) return NextResponse.json({ ok: false, error: 'criterion_not_found' }, { status: 404 })

    targetType = 'criterion_evidence'
    criterionId = cid
    criterionName = target.criterionName
    previousValue = target.effectiveEvidenceLevel
    nextState = applyCriterionEvidenceOverride(state, cid, value as EvidenceLevel)
    newValue = value
  }

  const saved = await db.transaction(async (tx) => {
    const [updatedAssessment] = await tx
      .update(candidateAssessments)
      .set({
        effectiveOverallMatch: nextState.effectiveOverallMatch,
        criterionResults: nextState.criterionResults,
        missingMustHaves: nextState.missingMustHaves,
        updatedAt: now,
      })
      .where(
        and(eq(candidateAssessments.candidateId, candidateId), eq(candidateAssessments.workspaceId, user.id)),
      )
      .returning()

    const [override] = await tx
      .insert(scoreOverrides)
      .values({
        candidateId,
        jobId,
        workspaceId: user.id,
        actorUserId: user.id,
        actorEmail: user.email ?? '',
        targetType,
        criterionId,
        criterionName,
        previousValue,
        newValue,
        reason,
        createdAt: now,
      })
      .returning()

    return { assessment: updatedAssessment, override }
  })

  const [screeningCall, overrideCounts, existingCard] = await Promise.all([
    loadScreeningCall(jobId, candidateId, user.id),
    loadOverrideCountMap(jobId, user.id),
    loadDecisionCard(candidateId, user.id),
  ])

  const savedCard = await refreshDecisionCardForCandidate({
    jobId,
    candidateId,
    workspaceId: user.id,
    jobTitle: job.title,
    uiLanguage: job.uiLanguage,
    assessment: saved.assessment,
    screeningCall,
    isShortlisted: existingCard?.isShortlisted ?? false,
    skipAiSummary: false,
  })

  return NextResponse.json({
    ok: true,
    assessment: serializeAssessment(saved.assessment),
    override: serializeScoreOverride(saved.override),
    candidate: serializeCandidate(
      candidate,
      saved.assessment,
      {
        status: screeningCall?.status ?? 'not_started',
        overridesCount: overrideCounts[candidateId] ?? 0,
      },
      savedCard,
    ),
    decisionCard: serializeDecisionCard(savedCard),
  })
}