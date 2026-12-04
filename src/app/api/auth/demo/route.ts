import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { ensureDemoJob, ensureWorkspace } from '@/lib/workspace'

export const runtime = 'nodejs'

async function findUserIdByEmail(admin: ReturnType<typeof createAdminClient>, email: string): Promise<string | null> {
  const { data, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 })
  if (error) throw error
  const found = data.users.find((u) => u.email?.toLowerCase() === email.toLowerCase())
  return found?.id ?? null
}

export async function POST() {
  const email = process.env.DEMO_HR_EMAIL
  const password = process.env.DEMO_HR_PASSWORD
  if (!email || !password) {
    return NextResponse.json({ ok: false, error: 'demo_not_configured' }, { status: 500 })
  }

  try {
    const supabase = await createClient()
    let { data: signData, error: signInError } = await supabase.auth.signInWithPassword({ email, password })

    if (signInError || !signData.user) {
      const admin = createAdminClient()
      const { data: created, error: createError } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      })
      if (createError && !/already|exists|registered/i.test(createError.message)) {
        return NextResponse.json({ ok: false, error: 'demo_create_failed' }, { status: 500 })
      }
      if (!created?.user && !signData.user) {
        const userId = await findUserIdByEmail(admin, email)
        if (!userId) return NextResponse.json({ ok: false, error: 'demo_create_failed' }, { status: 500 })
      }
      const retry = await supabase.auth.signInWithPassword({ email, password })
      signData = retry.data
      signInError = retry.error
    }

    if (signInError || !signData.user) {
      return NextResponse.json({ ok: false, error: 'demo_signin_failed' }, { status: 500 })
    }

    await ensureWorkspace(signData.user.id, 'Demo Workspace')
    await ensureDemoJob(signData.user.id)

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ ok: false, error: 'demo_failed' }, { status: 500 })
  }
}