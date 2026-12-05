import { NextResponse } from 'next/server'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '@/db'
import { candidates } from '@/db/schema'
import { serializeCandidate } from '@/lib/candidates'
import { loadDecisionCard } from '@/lib/decision-card-store'
import { loadOwnedJob, requireUser } from '@/lib/jobs'
import {
  loadCandidateAssessment,
  loadOwnedCandidate,
  loadOverrideCountMap,
  loadScreeningCall,
} from '@/lib/screening'
import { deleteCvBytes } from '@/lib/storage'

export const runtime = 'nodejs'

const patchSchema = z
  .object({
    contactName: z.string().trim().max(200).nullable().optional(),
    contactEmail: z.string().trim().max(254).nullable().optional(),
    contactPhone: z.string().trim().max(50).nullable().optional(),
    contactLinkedin: z.string().trim().max(500).nullable().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: 'empty_patch' })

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

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_body' }, { status: 400 })
  }

  const parsed = patchSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ ok: false, error: 'invalid_patch' }, { status: 400 })

  const updates: Partial<typeof candidates.$inferInsert> = { updatedAt: new Date() }
  if (parsed.data.contactName !== undefined) updates.contactName = parsed.data.contactName
  if (parsed.data.contactEmail !== undefined) updates.contactEmail = parsed.data.contactEmail
  if (parsed.data.contactPhone !== undefined) updates.contactPhone = parsed.data.contactPhone
  if (parsed.data.contactLinkedin !== undefined) updates.contactLinkedin = parsed.data.contactLinkedin

  const [updated] = await db
    .update(candidates)
    .set(updates)
    .where(
      and(eq(candidates.id, candidateId), eq(candidates.jobId, jobId), eq(candidates.workspaceId, user.id)),
    )
    .returning()

  const [assessment, screeningCall, overrideCounts, existingCard] = await Promise.all([
    loadCandidateAssessment(candidateId, user.id),
    loadScreeningCall(jobId, candidateId, user.id),
    loadOverrideCountMap(jobId, user.id),
    loadDecisionCard(candidateId, user.id),
  ])

  return NextResponse.json({
    ok: true,
    candidate: serializeCandidate(
      updated ?? candidate,
      assessment,
      {
        status: screeningCall?.status ?? 'not_started',
        overridesCount: overrideCounts[candidateId] ?? 0,
      },
      existingCard,
    ),
  })
}

export async function DELETE(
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

  await db
    .delete(candidates)
    .where(
      and(eq(candidates.id, candidateId), eq(candidates.jobId, jobId), eq(candidates.workspaceId, user.id)),
    )

  // Best-effort: remove the private file so a deleted candidate leaves no
  // orphaned CV in storage. A storage failure must not fail the delete.
  if (candidate.storagePath) {
    try {
      await deleteCvBytes(candidate.storagePath)
    } catch {
      // ignore
    }
  }

  return NextResponse.json({ ok: true })
}