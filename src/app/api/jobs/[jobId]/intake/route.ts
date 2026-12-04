import { NextResponse } from 'next/server'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '@/db'
import { intakeMessages, jobs } from '@/db/schema'
import { generateIntakeReply, type IntakeTurn } from '@/lib/ai/tasks'
import { loadIntakeMessages, loadOwnedJob, requireUser } from '@/lib/jobs'

export const runtime = 'nodejs'

const bodySchema = z.object({
  message: z.string().trim().min(1).max(4000),
})

export async function POST(request: Request, { params }: { params: Promise<{ jobId: string }> }) {
  const user = await requireUser()
  if (!user) return NextResponse.json({ ok: false, error: 'unauthenticated' }, { status: 401 })

  const { jobId } = await params
  const job = await loadOwnedJob(jobId, user.id)
  if (!job) return NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 })

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_body' }, { status: 400 })
  }

  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ ok: false, error: 'invalid_message' }, { status: 400 })

  const [userMessage] = await db
    .insert(intakeMessages)
    .values({ jobId, workspaceId: user.id, role: 'user', content: parsed.data.message })
    .returning()

  const prior = await loadIntakeMessages(jobId, user.id)
  const history: IntakeTurn[] = prior.map((m) => ({ role: m.role, content: m.content }))

  let assistantMessage: typeof intakeMessages.$inferSelect
  let unresolvedTechnicalGaps: string[] = job.unresolvedTechnicalGaps ?? []
  let contextSufficient = false

  try {
    const result = await generateIntakeReply({
      language: job.uiLanguage,
      jobTitle: job.title,
      history,
    })
    contextSufficient = result.contextSufficient
    unresolvedTechnicalGaps = result.unresolvedTechnicalGaps ?? []

    const [saved] = await db
      .insert(intakeMessages)
      .values({ jobId, workspaceId: user.id, role: 'assistant', content: result.reply })
      .returning()
    assistantMessage = saved
  } catch {
    const [saved] = await db
      .insert(intakeMessages)
      .values({
        jobId,
        workspaceId: user.id,
        role: 'assistant',
        content:
          job.uiLanguage === 'ar'
            ? 'عذرًا، تعذّر الاتصال بالمساعد الذكي الآن. يُرجى المحاولة مرة أخرى.'
            : 'Sorry, the AI consultant is unavailable right now. Please try again.',
      })
      .returning()
    assistantMessage = saved
  }

  await db
    .update(jobs)
    .set({
      unresolvedTechnicalGaps,
      intakeSummary: assistantMessage.content,
      updatedAt: new Date(),
    })
    .where(and(eq(jobs.id, jobId), eq(jobs.workspaceId, user.id)))

  return NextResponse.json({
    ok: true,
    userMessage,
    assistantMessage,
    unresolvedTechnicalGaps,
    contextSufficient,
  })
}