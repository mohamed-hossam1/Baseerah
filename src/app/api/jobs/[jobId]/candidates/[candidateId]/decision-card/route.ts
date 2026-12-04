import { NextResponse } from 'next/server'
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

  const [assessment, screeningCall, existingCard, overrideCounts] = await Promise.all([
    loadCandidateAssessment(candidateId, user.id),
    loadScreeningCall(jobId, candidateId, user.id),
    loadDecisionCard(candidateId, user.id),
    loadOverrideCountMap(jobId, user.id),
  ])

  if (!assessment) return NextResponse.json({ ok: false, error: 'assessment_not_found' }, { status: 400 })

  const savedCard = await refreshDecisionCardForCandidate({
    jobId,
    candidateId,
    workspaceId: user.id,
    jobTitle: job.title,
    uiLanguage: job.uiLanguage,
    assessment,
    screeningCall,
    isShortlisted: existingCard?.isShortlisted ?? false,
    skipAiSummary: false,
  })

  return NextResponse.json({
    ok: true,
    decisionCard: serializeDecisionCard(savedCard),
    candidate: serializeCandidate(candidate, assessment, {
      status: screeningCall?.status ?? 'not_started',
      overridesCount: overrideCounts[candidateId] ?? 0,
    }, savedCard),
  })
}