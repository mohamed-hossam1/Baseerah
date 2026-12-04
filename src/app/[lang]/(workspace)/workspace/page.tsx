import { redirect } from 'next/navigation'
import { desc, eq } from 'drizzle-orm'
import { db } from '@/db'
import { jobs } from '@/db/schema'
import { createClient } from '@/lib/supabase/server'
import { ensureWorkspace } from '@/lib/workspace'
import { hasLocale } from '@/lib/i18n'
import WorkspaceView from '@/components/WorkspaceView'

export default async function WorkspacePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect(`/${hasLocale(lang) ? lang : 'ar'}/signin`)
  }

  await ensureWorkspace(user.id)

  const rows = await db.select().from(jobs).where(eq(jobs.workspaceId, user.id)).orderBy(desc(jobs.createdAt))
  const serialized = rows.map((job) => ({
    id: job.id,
    title: job.title,
    status: job.status,
    createdAt: job.createdAt.toISOString(),
  }))

  return <WorkspaceView email={user.email ?? null} jobs={serialized} />
}