import 'server-only'

import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { jobs, workspaces } from '@/db/schema'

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