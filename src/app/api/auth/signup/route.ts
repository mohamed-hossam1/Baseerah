import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { ensureWorkspace } from '@/lib/workspace'

export const runtime = 'nodejs'

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6).max(72),
})

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_body' }, { status: 400 })
  }

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'weak_password' }, { status: 400 })
  }

  const { email, password } = parsed.data
  const admin = createAdminClient()

  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true })
  if (error || !data.user) {
    const alreadyExists = /already|exists|registered/i.test(error?.message ?? '')
    return NextResponse.json(
      { ok: false, error: alreadyExists ? 'email_exists' : 'signup_failed' },
      { status: alreadyExists ? 409 : 500 },
    )
  }

  await ensureWorkspace(data.user.id, 'My Workspace')

  const supabase = await createClient()
  const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
  if (signInError) {
    return NextResponse.json({ ok: false, error: 'signin_failed' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}