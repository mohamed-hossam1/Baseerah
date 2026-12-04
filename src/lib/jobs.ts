import 'server-only'

import { and, asc, desc, eq } from 'drizzle-orm'
import { db } from '@/db'
import { criteria, evaluationMatrices, intakeMessages, jobs } from '@/db/schema'
import { isUuid } from '@/lib/ids'
import { createClient } from '@/lib/supabase/server'

export async function requireUser() {
  const supabase = await createClient()
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser()
      if (user) return user
      if (error && attempt === 0 && /retry|fetch|timeout|network/i.test(`${error.name} ${error.message}`)) {
        continue
      }
      return null
    } catch {
      if (attempt === 0) continue
      return null
    }
  }
  return null
}

export async function loadOwnedJob(jobId: string, userId: string) {
  // A malformed id can never own a job, and querying it would throw instead of
  // returning "not found", so short-circuit before touching the database.
  if (!isUuid(jobId) || !isUuid(userId)) return null
  const [job] = await db
    .select()
    .from(jobs)
    .where(and(eq(jobs.id, jobId), eq(jobs.workspaceId, userId)))
    .limit(1)
  return job ?? null
}

export async function loadIntakeMessages(jobId: string, workspaceId: string) {
  return db
    .select()
    .from(intakeMessages)
    .where(and(eq(intakeMessages.jobId, jobId), eq(intakeMessages.workspaceId, workspaceId)))
    .orderBy(asc(intakeMessages.createdAt))
}

export async function loadLatestMatrix(jobId: string, workspaceId: string) {
  const [matrix] = await db
    .select()
    .from(evaluationMatrices)
    .where(and(eq(evaluationMatrices.jobId, jobId), eq(evaluationMatrices.workspaceId, workspaceId)))
    .orderBy(desc(evaluationMatrices.version), desc(evaluationMatrices.createdAt))
    .limit(1)
  if (!matrix) return null

  const rows = await db
    .select()
    .from(criteria)
    .where(and(eq(criteria.matrixId, matrix.id), eq(criteria.workspaceId, workspaceId)))
    .orderBy(asc(criteria.sortOrder))

  return { matrix, criteria: rows }
}

export async function nextMatrixVersion(jobId: string, workspaceId: string): Promise<number> {
  const [latest] = await db
    .select({ version: evaluationMatrices.version })
    .from(evaluationMatrices)
    .where(and(eq(evaluationMatrices.jobId, jobId), eq(evaluationMatrices.workspaceId, workspaceId)))
    .orderBy(desc(evaluationMatrices.version))
    .limit(1)
  return (latest?.version ?? 0) + 1
}