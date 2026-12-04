import { NextResponse } from 'next/server'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '@/db'
import { criteria, evaluationMatrices, jobs } from '@/db/schema'
import { loadLatestMatrix, loadOwnedJob, nextMatrixVersion, requireUser } from '@/lib/jobs'

export const runtime = 'nodejs'

const criterionInput = z.object({
  name: z.string().trim().min(1).max(200),
  requirementType: z.enum(['must_have', 'nice_to_have']),
  weight: z.number().int().min(1).max(100),
  expectedLevel: z.string().max(200),
})

const bodySchema = z.object({
  jdText: z.string().max(20000).nullable().optional(),
  aiDisclosure: z.boolean().optional(),
  criteria: z.array(criterionInput).max(100),
})

export async function PUT(request: Request, { params }: { params: Promise<{ jobId: string }> }) {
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

  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ ok: false, error: 'invalid_matrix' }, { status: 400 })

  const existing = await loadLatestMatrix(jobId, user.id)
  const shouldCreateNewVersion = !existing?.matrix || existing.matrix.isApproved
  const version = shouldCreateNewVersion ? await nextMatrixVersion(jobId, user.id) : existing.matrix.version

  const { matrix, criteria: savedCriteria } = await db.transaction(async (tx) => {
    let matrixRow = existing?.matrix
    if (!matrixRow || matrixRow.isApproved) {
      const [created] = await tx
        .insert(evaluationMatrices)
        .values({ jobId, workspaceId: user.id, version, isApproved: false })
        .returning()
      matrixRow = created
    }

    await tx.delete(criteria).where(and(eq(criteria.matrixId, matrixRow.id), eq(criteria.workspaceId, user.id)))

    const inserted = await tx
      .insert(criteria)
      .values(
        parsed.data.criteria.map((criterion, index) => ({
          matrixId: matrixRow.id,
          jobId,
          workspaceId: user.id,
          name: criterion.name,
          requirementType: criterion.requirementType,
          weight: criterion.weight,
          expectedLevel: criterion.expectedLevel,
          sortOrder: index,
        })),
      )
      .returning()

    const jobUpdates: Partial<typeof jobs.$inferInsert> = { updatedAt: new Date() }
    if (parsed.data.jdText !== undefined) jobUpdates.jdText = parsed.data.jdText
    if (parsed.data.aiDisclosure !== undefined) jobUpdates.aiDisclosure = parsed.data.aiDisclosure
    await tx.update(jobs).set(jobUpdates).where(and(eq(jobs.id, jobId), eq(jobs.workspaceId, user.id)))

    return { matrix: matrixRow, criteria: inserted }
  })

  const [updatedJob] = await db
    .select()
    .from(jobs)
    .where(and(eq(jobs.id, jobId), eq(jobs.workspaceId, user.id)))
    .limit(1)

  return NextResponse.json({ ok: true, job: updatedJob, matrix: { matrix, criteria: savedCriteria } })
}