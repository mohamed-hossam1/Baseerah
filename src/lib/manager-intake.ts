import 'server-only'

import { and, desc, eq } from 'drizzle-orm'
import { db } from '@/db'
import {
  jobs,
  managerIntakeForms,
  type Job,
  type ManagerChatMessage,
  type ManagerIntakeAnswer,
  type ManagerIntakeForm,
  type ManagerIntakeQuestion,
} from '@/db/schema'

export interface ManagerIntakeFormView {
  token: string
  status: ManagerIntakeForm['status']
  jobTitle: string
  uiLanguage: string
  questions: ManagerIntakeQuestion[]
  answers: ManagerIntakeAnswer[]
  messages: ManagerChatMessage[]
  contextSufficient: boolean
  submittedAt: string | null
}

export interface ManagerIntakeFormWithJob {
  form: ManagerIntakeForm
  job: Job
}

export function serializeManagerIntakeForm(form: ManagerIntakeForm, jobTitle: string, uiLanguage: string): ManagerIntakeFormView {
  return toView(form, jobTitle, uiLanguage)
}

function toView(form: ManagerIntakeForm, jobTitle: string, uiLanguage: string): ManagerIntakeFormView {
  return {
    token: form.token,
    status: form.status,
    jobTitle,
    uiLanguage,
    questions: form.questions ?? [],
    answers: form.answers ?? [],
    messages: form.messages ?? [],
    contextSufficient: form.contextSufficient ?? false,
    submittedAt: form.submittedAt ? form.submittedAt.toISOString() : null,
  }
}

export async function loadManagerIntakeFormRecordByToken(token: string): Promise<ManagerIntakeFormWithJob | null> {
  const [row] = await db
    .select({ form: managerIntakeForms, job: jobs })
    .from(managerIntakeForms)
    .innerJoin(jobs, eq(managerIntakeForms.jobId, jobs.id))
    .where(eq(managerIntakeForms.token, token))
    .limit(1)

  return row ?? null
}

export async function loadManagerIntakeFormByToken(token: string): Promise<ManagerIntakeFormView | null> {
  const row = await loadManagerIntakeFormRecordByToken(token)
  if (!row) return null
  return toView(row.form, row.job.title, row.job.uiLanguage)
}

export async function loadLatestManagerIntakeFormRecord(
  jobId: string,
  workspaceId: string,
): Promise<ManagerIntakeFormWithJob | null> {
  const [row] = await db
    .select({ form: managerIntakeForms, job: jobs })
    .from(managerIntakeForms)
    .innerJoin(jobs, eq(managerIntakeForms.jobId, jobs.id))
    .where(and(eq(managerIntakeForms.jobId, jobId), eq(managerIntakeForms.workspaceId, workspaceId)))
    .orderBy(desc(managerIntakeForms.createdAt))
    .limit(1)

  return row ?? null
}

export async function loadLatestManagerIntakeForm(jobId: string, workspaceId: string): Promise<ManagerIntakeFormView | null> {
  const row = await loadLatestManagerIntakeFormRecord(jobId, workspaceId)
  if (!row) return null
  return toView(row.form, row.job.title, row.job.uiLanguage)
}