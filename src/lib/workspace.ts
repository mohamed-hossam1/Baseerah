import 'server-only'

import { and, count, desc, eq, max } from 'drizzle-orm'
import { db } from '@/db'
import {
  candidateAssessments,
  candidates,
  criteria,
  decisionCards,
  jobs,
  managerIntakeForms,
  shortlistLinks,
  workspaces,
  type ManagerIntakeForm,
} from '@/db/schema'

export async function ensureWorkspace(userId: string, name?: string, uiLanguage = 'ar') {
  const existing = await db.select().from(workspaces).where(eq(workspaces.id, userId)).limit(1)
  if (existing.length > 0) return existing[0]

  const inserted = await db
    .insert(workspaces)
    .values({ id: userId, ownerId: userId, name: name ?? 'My Workspace', uiLanguage })
    .onConflictDoNothing()
    .returning()

  if (inserted.length > 0) return inserted[0]

  const [fallback] = await db.select().from(workspaces).where(eq(workspaces.id, userId)).limit(1)
  return fallback
}

const SAMPLE_JOB = {
  title: 'Senior Backend Engineer',
  status: 'active',
  jdText:
    'We are hiring a Senior Backend Engineer to design and scale our core services. You will own API design, data modeling, and reliability for high-traffic systems, and mentor other engineers.',
}

export async function ensureDemoJob(userId: string) {
  const existing = await db.select({ id: jobs.id }).from(jobs).where(eq(jobs.workspaceId, userId)).limit(1)
  if (existing.length > 0) return

  await db.insert(jobs).values({
    workspaceId: userId,
    title: SAMPLE_JOB.title,
    status: SAMPLE_JOB.status,
    uiLanguage: 'ar',
    jdText: SAMPLE_JOB.jdText,
    aiDisclosure: true,
  })
}

export type ManagerFormStatus = 'none' | 'pending' | 'completed' | 'skipped_with_assumptions'

export interface WorkspaceJobSummary {
  id: string
  title: string
  status: string
  uiLanguage: string
  createdAt: string
  updatedAt: string
  criteriaCount: number
  managerFormStatus: ManagerFormStatus
  totalCandidates: number
  evaluatedCandidates: number
  shortlistedCount: number
  shortlistToken: string | null
  topMatchScore: number | null
}

export interface WorkspaceStats {
  totalJobs: number
  approvedJobs: number
  totalCandidates: number
  evaluatedCandidates: number
  totalShortlisted: number
  pendingManagerForms: number
}

export interface WorkspaceOverview {
  stats: WorkspaceStats
  jobs: WorkspaceJobSummary[]
}

export async function loadWorkspaceOverview(workspaceId: string): Promise<WorkspaceOverview> {
  const workspaceJobs = await db
    .select()
    .from(jobs)
    .where(eq(jobs.workspaceId, workspaceId))
    .orderBy(desc(jobs.createdAt))

  if (workspaceJobs.length === 0) {
    return {
      stats: {
        totalJobs: 0,
        approvedJobs: 0,
        totalCandidates: 0,
        evaluatedCandidates: 0,
        totalShortlisted: 0,
        pendingManagerForms: 0,
      },
      jobs: [],
    }
  }

  const [criteriaCounts, intakeForms, candidateCounts, assessmentCounts, shortlistCounts, activeLinks] =
    await Promise.all([
      db
        .select({ jobId: criteria.jobId, total: count() })
        .from(criteria)
        .where(eq(criteria.workspaceId, workspaceId))
        .groupBy(criteria.jobId),
      db
        .select()
        .from(managerIntakeForms)
        .where(eq(managerIntakeForms.workspaceId, workspaceId))
        .orderBy(desc(managerIntakeForms.createdAt)),
      db
        .select({ jobId: candidates.jobId, total: count() })
        .from(candidates)
        .where(and(eq(candidates.workspaceId, workspaceId), eq(candidates.isDuplicate, false)))
        .groupBy(candidates.jobId),
      db
        .select({
          jobId: candidateAssessments.jobId,
          total: count(),
          topScore: max(candidateAssessments.effectiveOverallMatch),
        })
        .from(candidateAssessments)
        .where(eq(candidateAssessments.workspaceId, workspaceId))
        .groupBy(candidateAssessments.jobId),
      db
        .select({ jobId: decisionCards.jobId, total: count() })
        .from(decisionCards)
        .where(and(eq(decisionCards.workspaceId, workspaceId), eq(decisionCards.isShortlisted, true)))
        .groupBy(decisionCards.jobId),
      db
        .select({ jobId: shortlistLinks.jobId, token: shortlistLinks.token })
        .from(shortlistLinks)
        .where(and(eq(shortlistLinks.workspaceId, workspaceId), eq(shortlistLinks.isActive, true)))
        .orderBy(desc(shortlistLinks.updatedAt)),
    ])

  const criteriaMap = new Map(criteriaCounts.map((row) => [row.jobId, Number(row.total)]))
  const candidateMap = new Map(candidateCounts.map((row) => [row.jobId, Number(row.total)]))
  const assessmentMap = new Map(
    assessmentCounts.map((row) => [row.jobId, { total: Number(row.total), topScore: row.topScore }]),
  )
  const shortlistMap = new Map(shortlistCounts.map((row) => [row.jobId, Number(row.total)]))
  const tokenMap = new Map<string, string>()
  for (const link of activeLinks) {
    if (!tokenMap.has(link.jobId)) tokenMap.set(link.jobId, link.token)
  }
  const latestFormByJob = new Map<string, ManagerIntakeForm>()
  for (const form of intakeForms) {
    if (!latestFormByJob.has(form.jobId)) latestFormByJob.set(form.jobId, form)
  }

  const summaries: WorkspaceJobSummary[] = workspaceJobs.map((job) => {
    const form = latestFormByJob.get(job.id)
    const assessment = assessmentMap.get(job.id)
    const managerFormStatus: ManagerFormStatus = form ? form.status : 'none'

    return {
      id: job.id,
      title: job.title,
      status: job.status,
      uiLanguage: job.uiLanguage,
      createdAt: job.createdAt.toISOString(),
      updatedAt: job.updatedAt.toISOString(),
      criteriaCount: criteriaMap.get(job.id) ?? 0,
      managerFormStatus,
      totalCandidates: candidateMap.get(job.id) ?? 0,
      evaluatedCandidates: assessment?.total ?? 0,
      shortlistedCount: shortlistMap.get(job.id) ?? 0,
      shortlistToken: tokenMap.get(job.id) ?? null,
      topMatchScore: assessment?.topScore ?? null,
    }
  })

  const stats: WorkspaceStats = {
    totalJobs: summaries.length,
    approvedJobs: summaries.filter((job) => job.status === 'matrix_approved').length,
    totalCandidates: summaries.reduce((sum, job) => sum + job.totalCandidates, 0),
    evaluatedCandidates: summaries.reduce((sum, job) => sum + job.evaluatedCandidates, 0),
    totalShortlisted: summaries.reduce((sum, job) => sum + job.shortlistedCount, 0),
    pendingManagerForms: summaries.filter((job) => job.managerFormStatus === 'pending').length,
  }

  return { stats, jobs: summaries }
}