import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/db'
import { screeningCalls, type ScreeningQuestion } from '@/db/schema'
import { serializeCandidate } from '@/lib/candidates'
import {
  loadDecisionCard,
  refreshDecisionCardForCandidate,
  serializeDecisionCard,
} from '@/lib/decision-card-store'
import {
  loadCandidateAssessment,
  loadOwnedCandidate,
  loadOverrideCountMap,
  loadScoreOverrides,
  loadScreeningCall,
  serializeScoreOverride,
  serializeScreeningCall,
} from '@/lib/screening'
import { loadOwnedJob, requireUser } from '@/lib/jobs'

export const runtime = 'nodejs'

const questionInput = z.object({
  id: z.string().min(1).max(100),
  kind: z.enum(['general', 'verification']),
  claimedItem: z.string().max(500).nullable().optional(),
  question: z.string().max(4000),
  expectedAnswer: z.string().max(4000),
  redFlag: z.string().max(4000),
  rating: z.enum(['strong', 'acceptable', 'weak']).nullable().optional(),
  note: z.string().max(4000).optional(),
})

const bodySchema = z.object({
  questions: z.array(questionInput).max(100).optional(),
  generalNotes: z.string().max(20000).optional(),
  status: z.enum(['in_progress', 'completed']).optional(),
})

function normalizeQuestions(questions: z.infer<typeof questionInput>[]): ScreeningQuestion[] {
  return questions.map((q) => ({
    id: q.id,
    kind: q.kind,
    claimedItem: q.kind === 'verification' ? (q.claimedItem ?? null) : null,
    question: q.question,
    expectedAnswer: q.expectedAnswer,
    redFlag: q.redFlag,
    rating: q.rating ?? null,
    note: q.note ?? '',
  }))
}

export async function GET(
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

  const [assessment, screeningCall, overrides, overrideCounts, decisionCard] = await Promise.all([
    loadCandidateAssessment(candidateId, user.id),
    loadScreeningCall(jobId, candidateId, user.id),
    loadScoreOverrides(jobId, candidateId, user.id),
    loadOverrideCountMap(jobId, user.id),
    loadDecisionCard(candidateId, user.id),
  ])

  return NextResponse.json({
    ok: true,
    candidate: serializeCandidate(
      candidate,
      assessment,
      {
        status: screeningCall?.status ?? 'not_started',
        overridesCount: overrideCounts[candidateId] ?? 0,
      },
      decisionCard,
    ),
    assessment,
    screeningCall: screeningCall ? serializeScreeningCall(screeningCall) : null,
    overrides: overrides.map(serializeScoreOverride),
    decisionCard: decisionCard ? serializeDecisionCard(decisionCard) : null,
  })
}

export async function PUT(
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

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_body' }, { status: 400 })
  }
  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ ok: false, error: 'invalid_body' }, { status: 400 })

  const existing = await loadScreeningCall(jobId, candidateId, user.id)
  const nextStatus = parsed.data.status ?? existing?.status ?? 'in_progress'
  const completedAt = nextStatus === 'completed' ? (existing?.completedAt ?? new Date()) : null
  const questions = parsed.data.questions !== undefined ? normalizeQuestions(parsed.data.questions) : (existing?.questions ?? [])
  const generalNotes = parsed.data.generalNotes !== undefined ? parsed.data.generalNotes : (existing?.generalNotes ?? '')
  const now = new Date()

  const [saved] = await db
    .insert(screeningCalls)
    .values({
      candidateId,
      jobId,
      workspaceId: user.id,
      status: nextStatus,
      questions,
      generalNotes,
      completedAt,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: screeningCalls.candidateId,
      set: { status: nextStatus, questions, generalNotes, completedAt, updatedAt: now },
    })
    .returning()

  const [assessment, overrides, overrideCounts, existingCard] = await Promise.all([
    loadCandidateAssessment(candidateId, user.id),
    loadScoreOverrides(jobId, candidateId, user.id),
    loadOverrideCountMap(jobId, user.id),
    loadDecisionCard(candidateId, user.id),
  ])

  let savedCard = existingCard
  if (assessment) {
    savedCard = await refreshDecisionCardForCandidate({
      jobId,
      candidateId,
      workspaceId: user.id,
      jobTitle: job.title,
      uiLanguage: job.uiLanguage,
      assessment,
      screeningCall: saved,
      isShortlisted: existingCard?.isShortlisted ?? false,
      skipAiSummary: Boolean(existingCard) && nextStatus !== 'completed',
    })
  }

  return NextResponse.json({
    ok: true,
    screeningCall: serializeScreeningCall(saved),
    candidate: serializeCandidate(
      candidate,
      assessment,
      {
        status: saved.status,
        overridesCount: overrideCounts[candidateId] ?? 0,
      },
      savedCard,
    ),
    overrides: overrides.map(serializeScoreOverride),
    decisionCard: savedCard ? serializeDecisionCard(savedCard) : null,
  })
}