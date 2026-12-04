import { NextResponse } from 'next/server'
import { desc, eq } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '@/db'
import { jobs } from '@/db/schema'
import { createClient } from '@/lib/supabase/server'
import { ensureWorkspace } from '@/lib/workspace'

export const runtime = 'nodejs'

const createSchema = z.object({
  title: z.string().trim().min(1).max(200),
  uiLanguage: z.enum(['ar', 'en']).optional(),
})

export async function GET() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ ok: false, error: 'unauthenticated' }, { status: 401 })
  }

  // Strict isolation: a Workspace id equals its owning HR user id.
  const rows = await db.select().from(jobs).where(eq(jobs.workspaceId, user.id)).orderBy(desc(jobs.createdAt))
  return NextResponse.json({ ok: true, jobs: rows })
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ ok: false, error: 'unauthenticated' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_body' }, { status: 400 })
  }

  const parsed = createSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'invalid_title' }, { status: 400 })
  }

  await ensureWorkspace(user.id)

  const [job] = await db
    .insert(jobs)
    .values({
      workspaceId: user.id,
      title: parsed.data.title,
      uiLanguage: parsed.data.uiLanguage ?? 'ar',
      status: 'draft',
    })
    .returning()

  return NextResponse.json({ ok: true, job }, { status: 201 })
}