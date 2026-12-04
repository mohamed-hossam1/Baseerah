import { NextResponse } from 'next/server'
import { and, eq } from 'drizzle-orm'
import { db } from '@/db'
import { candidates } from '@/db/schema'
import { loadOwnedJob, requireUser } from '@/lib/jobs'
import { loadOwnedCandidate } from '@/lib/screening'
import { deleteCvBytes } from '@/lib/storage'

export const runtime = 'nodejs'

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