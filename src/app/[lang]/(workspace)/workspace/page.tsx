import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ensureWorkspace, loadWorkspaceOverview } from '@/lib/workspace'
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

  const { stats, jobs: jobSummaries } = await loadWorkspaceOverview(user.id)

  return <WorkspaceView email={user.email ?? null} jobs={jobSummaries} stats={stats} />
}