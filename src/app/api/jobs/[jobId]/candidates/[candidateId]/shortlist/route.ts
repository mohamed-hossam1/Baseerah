import { NextResponse } from 'next/server'
import { z } from 'zod'
import { serializeCandidate } from '@/lib/candidates'
import { loadOwnedJob, requireUser } from '@/lib/jobs'
import {
  loadCandidateAssessment,
  loadOwnedCandidate,
  loadOverrideCountMap,
  loadScreeningCall,
} from '@/lib/screening'
import {
  loadDecisionCard,
  refreshDecisionCardForCandidate,
  serializeDecisionCard,
} from '@/lib/decision-card-store'

export const runtime = 'nodejs'

const bodySchema = z.object({
  shortlisted: z.boolean(),
})

export async function PATCH(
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

  const [screeningCall, existingCard, overrideCounts] = await Promise.all([
    loadScreeningCall(jobId, candidateId, user.id),
    loadDecisionCard(candidateId, user.id),
    loadOverrideCountMap(jobId, user.id),
  ])

  const savedCard = await refreshDecisionCardForCandidate({
    jobId,
    candidateId,
    workspaceId: user.id,
    jobTitle: job.title,
    uiLanguage: job.uiLanguage,
    assessment,
    screeningCall,
    isShortlisted: parsed.data.shortlisted,
    skipAiSummary: Boolean(existingCard),
  })

  return NextResponse.json({
    ok: true,
    candidate: serializeCandidate(
      candidate,
      assessment,
      {
        status: screeningCall?.status ?? 'not_started',
        overridesCount: overrideCounts[candidateId] ?? 0,
      },
      savedCard,
    ),
    decisionCard: serializeDecisionCard(savedCard),
  })
}