import { randomBytes } from 'node:crypto'
import { NextResponse } from 'next/server'
import { db } from '@/db'
import { managerIntakeForms } from '@/db/schema'
import { loadOwnedJob, requireUser } from '@/lib/jobs'
import { serializeManagerIntakeForm } from '@/lib/manager-intake'

export const runtime = 'nodejs'

export async function POST(_request: Request, { params }: { params: Promise<{ jobId: string }> }) {
  const user = await requireUser()
  if (!user) return NextResponse.json({ ok: false, error: 'unauthenticated' }, { status: 401 })

  const { jobId } = await params
  const job = await loadOwnedJob(jobId, user.id)
  if (!job) return NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 })

  const token = randomBytes(24).toString('base64url')
  const [form] = await db
    .insert(managerIntakeForms)
    .values({
      jobId,
      workspaceId: user.id,
      token,
      questions: [],
      answers: [],
      messages: [],
      status: 'pending',
    })
    .returning()

  return NextResponse.json({
    ok: true,
    form: serializeManagerIntakeForm(form, job.title, job.uiLanguage),
    url: `/m/${token}`,
  })
}