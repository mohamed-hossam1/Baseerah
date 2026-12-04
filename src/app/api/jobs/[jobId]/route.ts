import { NextResponse } from 'next/server'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '@/db'
import { jobs } from '@/db/schema'
import { loadRankedCandidates, serializeCandidate } from '@/lib/candidates'
import { loadActiveShortlistLink, loadDecisionCardMap } from '@/lib/decision-card-store'
import { loadIntakeMessages, loadLatestMatrix, loadOwnedJob, requireUser } from '@/lib/jobs'
import { loadLatestManagerIntakeForm } from '@/lib/manager-intake'
import { loadOverrideCountMap, loadScreeningCallStatusMap } from '@/lib/screening'

export const runtime = 'nodejs'

const patchSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    jdText: z.string().max(20000).nullable().optional(),
    aiDisclosure: z.boolean().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: 'empty_patch' })

export async function GET(_request: Request, { params }: { params: Promise<{ jobId: string }> }) {
  const user = await requireUser()
  if (!user) return NextResponse.json({ ok: false, error: 'unauthenticated' }, { status: 401 })

  const { jobId } = await params
  const job = await loadOwnedJob(jobId, user.id)
  if (!job) return NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 })

  const [messages, matrix, managerIntakeForm, ranked, decisionCardMap, screeningStatus, overrideCounts, shortlistLink] =
    await Promise.all([
      loadIntakeMessages(jobId, user.id),
      loadLatestMatrix(jobId, user.id),
      loadLatestManagerIntakeForm(jobId, user.id),
      loadRankedCandidates(jobId, user.id),
      loadDecisionCardMap(jobId, user.id),
      loadScreeningCallStatusMap(jobId, user.id),
      loadOverrideCountMap(jobId, user.id),
      loadActiveShortlistLink(jobId, user.id),
    ])

  return NextResponse.json({
    ok: true,
    job,
    intakeMessages: messages,
    matrix,
    managerIntakeForm,
    shortlistUrl: shortlistLink ? `/s/${shortlistLink.token}` : null,
    candidates: ranked.map(({ candidate, assessment }) =>
      serializeCandidate(
        candidate,
        assessment,
        {
          status: screeningStatus[candidate.id] ?? 'not_started',
          overridesCount: overrideCounts[candidate.id] ?? 0,
        },
        decisionCardMap[candidate.id] ?? null,
      ),
    ),
  })
}

export async function PATCH(request: Request, { params }: { params: Promise<{ jobId: string }> }) {
  const user = await requireUser()
  if (!user) return NextResponse.json({ ok: false, error: 'unauthenticated' }, { status: 401 })

  const { jobId } = await params
  const job = await loadOwnedJob(jobId, user.id)
  if (!job) return NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 })

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_body' }, { status: 400 })
  }

  const parsed = patchSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ ok: false, error: 'invalid_patch' }, { status: 400 })

  const updates: Partial<typeof jobs.$inferInsert> = { updatedAt: new Date() }
  if (parsed.data.title !== undefined) updates.title = parsed.data.title
  if (parsed.data.jdText !== undefined) updates.jdText = parsed.data.jdText
  if (parsed.data.aiDisclosure !== undefined) updates.aiDisclosure = parsed.data.aiDisclosure

  const [updated] = await db
    .update(jobs)
    .set(updates)
    .where(and(eq(jobs.id, jobId), eq(jobs.workspaceId, user.id)))
    .returning()

  return NextResponse.json({ ok: true, job: updated })
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ jobId: string }> }) {
  const user = await requireUser()
  if (!user) return NextResponse.json({ ok: false, error: 'unauthenticated' }, { status: 401 })

  const { jobId } = await params
  const job = await loadOwnedJob(jobId, user.id)
  if (!job) return NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 })

  await db.delete(jobs).where(and(eq(jobs.id, jobId), eq(jobs.workspaceId, user.id)))

  return NextResponse.json({ ok: true })
}