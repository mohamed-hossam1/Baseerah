import { NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '@/db'
import { screeningCalls } from '@/db/schema'
import { regenerateScreeningQuestion } from '@/lib/ai/screening-guide'
import {
  loadOwnedCandidate,
  loadScreeningCall,
  serializeScreeningCall,
} from '@/lib/screening'
import { loadOwnedJob, requireUser } from '@/lib/jobs'

export const runtime = 'nodejs'

const bodySchema = z.object({ questionId: z.string().min(1) })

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

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_body' }, { status: 400 })
  }
  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ ok: false, error: 'invalid_body' }, { status: 400 })

  const existing = await loadScreeningCall(jobId, candidateId, user.id)
  if (!existing) return NextResponse.json({ ok: false, error: 'screening_not_found' }, { status: 404 })

  const target = (existing.questions ?? []).find((q) => q.id === parsed.data.questionId)
  if (!target) return NextResponse.json({ ok: false, error: 'question_not_found' }, { status: 404 })

  try {
    const regenerated = await regenerateScreeningQuestion({
      jobTitle: job.title,
      uiLanguage: job.uiLanguage,
      question: target,
    })

    const questions = (existing.questions ?? []).map((q) =>
      q.id === target.id
        ? { ...q, question: regenerated.question, expectedAnswer: regenerated.expectedAnswer, redFlag: regenerated.redFlag }
        : q,
    )

    const [saved] = await db
      .update(screeningCalls)
      .set({ questions, updatedAt: new Date() })
      .where(eq(screeningCalls.id, existing.id))
      .returning()

    return NextResponse.json({ ok: true, screeningCall: serializeScreeningCall(saved) })
  } catch {
    return NextResponse.json({ ok: false, error: 'regeneration_failed' }, { status: 502 })
  }
}