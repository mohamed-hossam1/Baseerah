import 'server-only'

import { and, asc, eq } from 'drizzle-orm'
import { db } from '@/db'
import {
  candidateAssessments,
  candidates,
  type Candidate,
  type CandidateAssessment,
  type CriterionResult,
  type DecisionCard,
  type RedactionStats,
  type ScreeningCallStatus,
} from '@/db/schema'
import type { DecisionCardView } from '@/lib/decision-card'

export interface ScreeningSummary {
  status: ScreeningCallStatus
  overridesCount: number
}

export interface SerializedAssessment {
  id: string
  candidateId: string
  jobId: string
  matrixId: string
  matrixVersion: number
  aiOverallMatch: number
  effectiveOverallMatch: number
  fairnessRationale: string
  strengths: string[]
  claimedItems: string[]
  missingMustHaves: string[]
  criterionResults: CriterionResult[]
  createdAt: string
  updatedAt: string
}

export interface SerializedCandidate {
  id: string
  jobId: string
  fileName: string
  mimeType: string
  fileSize: number
  status: Candidate['status']
  errorCode: string | null
  errorMessage: string | null
  isDuplicate: boolean
  duplicateOfCandidateId: string | null
  rawTextLength: number | null
  blindText: string | null
  contactName: string | null
  contactEmail: string | null
  contactPhone: string | null
  contactLinkedin: string | null
  redactionStats: RedactionStats
  storagePath: string
  consentConfirmed: boolean
  createdAt: string
  updatedAt: string
  assessment: SerializedAssessment | null
  screeningCallStatus: ScreeningCallStatus
  overridesCount: number
  decisionCard: DecisionCardView | null
}

export function serializeAssessment(row: CandidateAssessment): SerializedAssessment {
  return {
    id: row.id,
    candidateId: row.candidateId,
    jobId: row.jobId,
    matrixId: row.matrixId,
    matrixVersion: row.matrixVersion,
    aiOverallMatch: row.aiOverallMatch,
    effectiveOverallMatch: row.effectiveOverallMatch,
    fairnessRationale: row.fairnessRationale,
    strengths: row.strengths ?? [],
    claimedItems: row.claimedItems ?? [],
    missingMustHaves: row.missingMustHaves ?? [],
    criterionResults: row.criterionResults ?? [],
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

export function serializeDecisionCard(row: DecisionCard): DecisionCardView {
  return {
    id: row.id,
    candidateId: row.candidateId,
    jobId: row.jobId,
    effectiveOverallMatch: row.effectiveOverallMatch,
    aiOverallMatch: row.aiOverallMatch,
    verifiedSkills: row.verifiedSkills ?? [],
    openRisks: row.openRisks ?? [],
    hrNotes: row.hrNotes ?? '',
    recommendation: row.recommendation,
    recommendationSummary: row.recommendationSummary,
    screeningCallStatus: row.screeningCallStatus,
    isShortlisted: row.isShortlisted,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

// Never exposes raw CV text or any personal identifier — only the blind text,
// status, redaction metadata, and the AI assessment are safe to send to the client.
export function serializeCandidate(
  row: Candidate,
  assessment?: CandidateAssessment | null,
  screening?: ScreeningSummary | null,
  decisionCard?: DecisionCard | DecisionCardView | null,
): SerializedCandidate {
  let serializedCard: DecisionCardView | null = null
  if (decisionCard) {
    serializedCard =
      'toISOString' in decisionCard && typeof decisionCard.toISOString === 'function'
        ? serializeDecisionCard(decisionCard as DecisionCard)
        : (decisionCard as DecisionCardView)
  }
  return {
    id: row.id,
    jobId: row.jobId,
    fileName: row.fileName,
    mimeType: row.mimeType,
    fileSize: row.fileSize,
    status: row.status,
    errorCode: row.errorCode,
    errorMessage: row.errorMessage,
    isDuplicate: row.isDuplicate,
    duplicateOfCandidateId: row.duplicateOfCandidateId,
    rawTextLength: row.rawTextLength,
    blindText: row.blindText,
    contactName: row.contactName ?? null,
    contactEmail: row.contactEmail ?? null,
    contactPhone: row.contactPhone ?? null,
    contactLinkedin: row.contactLinkedin ?? null,
    redactionStats: row.redactionStats ?? { count: 0, categories: [] },
    storagePath: row.storagePath,
    consentConfirmed: row.consentConfirmed,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    assessment: assessment ? serializeAssessment(assessment) : null,
    screeningCallStatus: screening?.status ?? 'not_started',
    overridesCount: screening?.overridesCount ?? 0,
    decisionCard: serializedCard,
  }
}

export async function loadCandidates(jobId: string, workspaceId: string): Promise<Candidate[]> {
  return db
    .select()
    .from(candidates)
    .where(and(eq(candidates.jobId, jobId), eq(candidates.workspaceId, workspaceId)))
    .orderBy(asc(candidates.createdAt))
}

export async function loadCandidateAssessments(
  jobId: string,
  workspaceId: string,
): Promise<CandidateAssessment[]> {
  return db
    .select()
    .from(candidateAssessments)
    .where(
      and(eq(candidateAssessments.jobId, jobId), eq(candidateAssessments.workspaceId, workspaceId)),
    )
}

/**
 * Rank candidates for display: evaluated candidates first (by effective overall
 * match descending), then ready candidates, then everything else (parsing,
 * analyzing, error, duplicate). Ties break by upload order for stability.
 */
export function rankCandidates(
  rows: Candidate[],
  assessments: Map<string, CandidateAssessment>,
): Candidate[] {
  const bucket = (candidate: Candidate): number => {
    if (assessments.has(candidate.id)) return 0
    if (candidate.status === 'ready') return 1
    return 2
  }

  return [...rows].sort((a, b) => {
    const bucketDiff = bucket(a) - bucket(b)
    if (bucketDiff !== 0) return bucketDiff

    const assessmentA = assessments.get(a.id)
    const assessmentB = assessments.get(b.id)
    if (assessmentA && assessmentB) {
      const scoreDiff = assessmentB.effectiveOverallMatch - assessmentA.effectiveOverallMatch
      if (scoreDiff !== 0) return scoreDiff
    }

    return a.createdAt.getTime() - b.createdAt.getTime()
  })
}

export async function loadRankedCandidates(
  jobId: string,
  workspaceId: string,
): Promise<Array<{ candidate: Candidate; assessment: CandidateAssessment | null }>> {
  const [rows, assessmentRows] = await Promise.all([
    loadCandidates(jobId, workspaceId),
    loadCandidateAssessments(jobId, workspaceId),
  ])
  const assessmentMap = new Map(assessmentRows.map((row) => [row.candidateId, row]))
  return rankCandidates(rows, assessmentMap).map((candidate) => ({
    candidate,
    assessment: assessmentMap.get(candidate.id) ?? null,
  }))
}

export async function findDuplicate(
  jobId: string,
  workspaceId: string,
  fileHash: string,
): Promise<Candidate | null> {
  const [existing] = await db
    .select()
    .from(candidates)
    .where(
      and(
        eq(candidates.jobId, jobId),
        eq(candidates.workspaceId, workspaceId),
        eq(candidates.fileHash, fileHash),
      ),
    )
    .limit(1)
  return existing ?? null
}