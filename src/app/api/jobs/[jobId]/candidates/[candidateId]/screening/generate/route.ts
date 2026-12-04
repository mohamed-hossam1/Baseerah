import { NextResponse } from 'next/server'
import { db } from '@/db'
import { screeningCalls } from '@/db/schema'
import { generateScreeningGuide } from '@/lib/ai/screening-guide'
import { serializeCandidate } from '@/lib/candidates'
import {
  loadCandidateAssessment,
  loadOwnedCandidate,
  loadOverrideCountMap,
  loadScreeningCall,
  serializeScreeningCall,
} from '@/lib/screening'
import { loadOwnedJob, requireUser } from '@/lib/jobs'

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

  const assessment = await loadCandidateAssessment(candidateId, user.id)
  if (!assessment) return NextResponse.json({ ok: false, error: 'assessment_not_found' }, { status: 400 })

  const existing = await loadScreeningCall(jobId, candidateId, user.id)

  try {
    const questions = await generateScreeningGuide({
      jobTitle: job.title,
      jdText: job.jdText,
      uiLanguage: job.uiLanguage,
      assessment: {
        claimedItems: assessment.claimedItems ?? [],
        criterionResults: (assessment.criterionResults ?? []).map((result) => ({
          criterionName: result.criterionName,
          aiEvidenceLevel: result.aiEvidenceLevel,
          effectiveEvidenceLevel: result.effectiveEvidenceLevel,
        })),
      },
    })

    const now = new Date()
    const [saved] = await db
      .insert(screeningCalls)
      .values({
        candidateId,
        jobId,
        workspaceId: user.id,
        status: 'in_progress',
        questions,
        generalNotes: existing?.generalNotes ?? '',
        completedAt: null,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: screeningCalls.candidateId,
        set: {
          status: 'in_progress',
          questions,
          completedAt: null,
          updatedAt: now,
        },
      })
      .returning()

    const overrideCounts = await loadOverrideCountMap(jobId, user.id)

    return NextResponse.json({
      ok: true,
      screeningCall: serializeScreeningCall(saved),
      candidate: serializeCandidate(candidate, assessment, {
        status: saved.status,
        overridesCount: overrideCounts[candidateId] ?? 0,
      }),
    })
  } catch {
    return NextResponse.json({ ok: false, error: 'generation_failed' }, { status: 502 })
  }
}