import 'server-only'

import { and, count, desc, eq } from 'drizzle-orm'
import { db } from '@/db'
import {
  candidateAssessments,
  candidates,
  scoreOverrides,
  screeningCalls,
  type Candidate,
  type CandidateAssessment,
  type OverrideTargetType,
  type ScoreOverride,
  type ScreeningCall,
  type ScreeningCallStatus,
  type ScreeningQuestion,
} from '@/db/schema'
import { isUuid } from '@/lib/ids'

export interface SerializedScreeningCall {
  id: string
  candidateId: string
  jobId: string
  status: ScreeningCallStatus
  questions: ScreeningQuestion[]
  generalNotes: string
  completedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface SerializedScoreOverride {
  id: string
  candidateId: string
  jobId: string
  actorUserId: string
  actorEmail: string
  targetType: OverrideTargetType
  criterionId: string | null
  criterionName: string | null
  previousValue: string
  newValue: string
  reason: string
  createdAt: string
}

export function serializeScreeningCall(row: ScreeningCall): SerializedScreeningCall {
  return {
    id: row.id,
    candidateId: row.candidateId,
    jobId: row.jobId,
    status: row.status,
    questions: row.questions ?? [],
    generalNotes: row.generalNotes ?? '',
    completedAt: row.completedAt ? row.completedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

export function serializeScoreOverride(row: ScoreOverride): SerializedScoreOverride {
  return {
    id: row.id,
    candidateId: row.candidateId,
    jobId: row.jobId,
    actorUserId: row.actorUserId,
    actorEmail: row.actorEmail,
    targetType: row.targetType,
    criterionId: row.criterionId,
    criterionName: row.criterionName,
    previousValue: row.previousValue,
    newValue: row.newValue,
    reason: row.reason,
    createdAt: row.createdAt.toISOString(),
  }
}

export async function loadScreeningCall(
  jobId: string,
  candidateId: string,
  workspaceId: string,
): Promise<ScreeningCall | null> {
  const [row] = await db
    .select()
    .from(screeningCalls)
    .where(
      and(
        eq(screeningCalls.jobId, jobId),
        eq(screeningCalls.candidateId, candidateId),
        eq(screeningCalls.workspaceId, workspaceId),
      ),
    )
    .limit(1)
  return row ?? null
}

export async function loadScoreOverrides(
  jobId: string,
  candidateId: string,
  workspaceId: string,
): Promise<ScoreOverride[]> {
  return db
    .select()
    .from(scoreOverrides)
    .where(
      and(
        eq(scoreOverrides.jobId, jobId),
        eq(scoreOverrides.candidateId, candidateId),
        eq(scoreOverrides.workspaceId, workspaceId),
      ),
    )
    .orderBy(desc(scoreOverrides.createdAt))
}

/** Map of candidateId -> real Screening Call status for a whole job. */
export async function loadScreeningCallStatusMap(
  jobId: string,
  workspaceId: string,
): Promise<Record<string, ScreeningCallStatus>> {
  const rows = await db
    .select({ candidateId: screeningCalls.candidateId, status: screeningCalls.status })
    .from(screeningCalls)
    .where(and(eq(screeningCalls.jobId, jobId), eq(screeningCalls.workspaceId, workspaceId)))
  const map: Record<string, ScreeningCallStatus> = {}
  for (const row of rows) map[row.candidateId] = row.status
  return map
}

/** Map of candidateId -> number of override audit rows for a whole job. */
export async function loadOverrideCountMap(
  jobId: string,
  workspaceId: string,
): Promise<Record<string, number>> {
  const rows = await db
    .select({ candidateId: scoreOverrides.candidateId, total: count() })
    .from(scoreOverrides)
    .where(and(eq(scoreOverrides.jobId, jobId), eq(scoreOverrides.workspaceId, workspaceId)))
    .groupBy(scoreOverrides.candidateId)
  const map: Record<string, number> = {}
  for (const row of rows) map[row.candidateId] = Number(row.total)
  return map
}

/** Load a candidate strictly scoped to the owning workspace. */
export async function loadOwnedCandidate(
  jobId: string,
  candidateId: string,
  workspaceId: string,
): Promise<Candidate | null> {
  // Malformed ids would reach Postgres as invalid UUIDs and throw, so treat
  // them as "not found" before querying.
  if (!isUuid(jobId) || !isUuid(candidateId) || !isUuid(workspaceId)) return null
  const [row] = await db
    .select()
    .from(candidates)
    .where(
      and(
        eq(candidates.id, candidateId),
        eq(candidates.jobId, jobId),
        eq(candidates.workspaceId, workspaceId),
      ),
    )
    .limit(1)
  return row ?? null
}

/** Load a candidate's assessment strictly scoped to the owning workspace. */
export async function loadCandidateAssessment(
  candidateId: string,
  workspaceId: string,
): Promise<CandidateAssessment | null> {
  const [row] = await db
    .select()
    .from(candidateAssessments)
    .where(
      and(eq(candidateAssessments.candidateId, candidateId), eq(candidateAssessments.workspaceId, workspaceId)),
    )
    .limit(1)
  return row ?? null
}