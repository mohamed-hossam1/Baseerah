import 'server-only'

import { and, eq } from 'drizzle-orm'
import { db } from '@/db'
import { criteria, evaluationMatrices, jobs } from '@/db/schema'
import { nextMatrixVersion } from '@/lib/jobs'

export interface MatrixCriterionInput {
  name: string
  requirementType: 'must_have' | 'nice_to_have'
  weight: number
  expectedLevel: string
}

export async function persistMatrixDraft(params: {
  jobId: string
  workspaceId: string
  jdText: string
  criteria: MatrixCriterionInput[]
  jobUpdates?: Partial<typeof jobs.$inferInsert>
}) {
  const { jobId, workspaceId, jdText, criteria: criterionRows, jobUpdates } = params
  const version = await nextMatrixVersion(jobId, workspaceId)

  return db.transaction(async (tx) => {
    const [matrix] = await tx
      .insert(evaluationMatrices)
      .values({ jobId, workspaceId, version, isApproved: false })
      .returning()

    const inserted = await tx
      .insert(criteria)
      .values(
        criterionRows.map((criterion, index) => ({
          matrixId: matrix.id,
          jobId,
          workspaceId,
          name: criterion.name,
          requirementType: criterion.requirementType,
          weight: criterion.weight,
          expectedLevel: criterion.expectedLevel,
          sortOrder: index,
        })),
      )
      .returning()

    await tx
      .update(jobs)
      .set({
        ...jobUpdates,
        jdText,
        status: 'draft',
        approvedMatrixVersion: null,
        approvedAt: null,
        updatedAt: new Date(),
      })
      .where(and(eq(jobs.id, jobId), eq(jobs.workspaceId, workspaceId)))

    return { matrix, criteria: inserted }
  })
}