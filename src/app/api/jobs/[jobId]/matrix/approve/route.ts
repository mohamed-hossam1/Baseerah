import { NextResponse } from 'next/server'
import { and, eq } from 'drizzle-orm'
import { db } from '@/db'
import { evaluationMatrices, jobs } from '@/db/schema'
import { loadLatestMatrix, loadOwnedJob, requireUser } from '@/lib/jobs'

export const runtime = 'nodejs'

export async function POST(_request: Request, { params }: { params: Promise<{ jobId: string }> }) {
  const user = await requireUser()
  if (!user) return NextResponse.json({ ok: false, error: 'unauthenticated' }, { status: 401 })

  const { jobId } = await params
  const job = await loadOwnedJob(jobId, user.id)
  if (!job) return NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 })

  const latest = await loadLatestMatrix(jobId, user.id)
  if (!latest) return NextResponse.json({ ok: false, error: 'no_matrix' }, { status: 400 })

  const now = new Date()

  const { matrix, job: updatedJob } = await db.transaction(async (tx) => {
    const [approvedMatrix] = await tx
      .update(evaluationMatrices)
      .set({ isApproved: true, approvedAt: now })
      .where(and(eq(evaluationMatrices.id, latest.matrix.id), eq(evaluationMatrices.workspaceId, user.id)))
      .returning()

    const [updated] = await tx
      .update(jobs)
      .set({
        approvedMatrixVersion: approvedMatrix.version,
        approvedAt: now,
        status: 'matrix_approved',
        updatedAt: now,
      })
      .where(and(eq(jobs.id, jobId), eq(jobs.workspaceId, user.id)))
      .returning()

    return { matrix: approvedMatrix, job: updated }
  })

  return NextResponse.json({ ok: true, job: updatedJob, matrix })
}