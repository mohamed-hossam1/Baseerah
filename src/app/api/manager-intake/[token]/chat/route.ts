import { NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '@/db'
import { managerIntakeForms } from '@/db/schema'
import { generateIntakeReply, generateMatrix, type IntakeTurn } from '@/lib/ai/tasks'
import { loadManagerIntakeFormRecordByToken, serializeManagerIntakeForm } from '@/lib/manager-intake'
import { persistMatrixDraft } from '@/lib/matrix-persistence'

export const runtime = 'nodejs'

const bodySchema = z.object({
  message: z.string().trim().min(1).max(4000),
})

function disclosureFooter(language: string): string {
  return language === 'ar'
    ? '\n\n---\nإشعار الشفافية: يستخدم فحص هذا الدور أدوات مساعدة بالذكاء الاصطناعي لتقييم السير الذاتية وفق المعايير أعلاه، ويُقيَّم المرشحون بناءً على الأدلة المُثبتة فقط.'
    : "\n\n---\nAI-assisted screening notice: This role's screening uses AI-assisted tools to evaluate CVs against the criteria above. Candidates are assessed on demonstrated evidence only."
}

export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const record = await loadManagerIntakeFormRecordByToken(token)
  if (!record) return NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 })

  if (record.form.status === 'completed') {
    return NextResponse.json({ ok: false, error: 'already_completed' }, { status: 409 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_body' }, { status: 400 })
  }

  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ ok: false, error: 'invalid_message' }, { status: 400 })

  const history: IntakeTurn[] = [
    ...(record.form.messages ?? []).map((m) => ({ role: m.role, content: m.content })),
    { role: 'user', content: parsed.data.message },
  ]

  let reply: string
  let contextSufficient = record.form.contextSufficient ?? false
  let unresolvedTechnicalGaps = record.job.unresolvedTechnicalGaps ?? []

  try {
    const result = await generateIntakeReply({
      language: record.job.uiLanguage,
      jobTitle: record.job.title,
      history,
    })
    reply = result.reply
    contextSufficient = result.contextSufficient
    unresolvedTechnicalGaps = result.unresolvedTechnicalGaps ?? []
  } catch {
    reply =
      record.job.uiLanguage === 'ar'
        ? 'عذرًا، تعذّر الاتصال بالمساعد الذكي الآن. يُرجى المحاولة مرة أخرى.'
        : 'Sorry, the AI consultant is unavailable right now. Please try again.'
  }

  const messages = [...(record.form.messages ?? []), { role: 'user' as const, content: parsed.data.message }, { role: 'assistant' as const, content: reply }]

  let status: 'pending' | 'completed' | 'skipped_with_assumptions' = record.form.status
  let submittedAt = record.form.submittedAt

  // Once the technical conversation has enough context, draft the JD + matrix
  // automatically so the HR dashboard shows the role as ready for review.
  if (contextSufficient) {
    const transcript = messages.map((m) => `${m.role === 'user' ? 'Technical Manager' : 'Consultant'}: ${m.content}`).join('\n')
    try {
      const generated = await generateMatrix({
        language: record.job.uiLanguage,
        jobTitle: record.job.title,
        intakeSummary: '',
        transcript,
      })
      const jdText = record.job.aiDisclosure ? generated.jdText + disclosureFooter(record.job.uiLanguage) : generated.jdText
      await persistMatrixDraft({
        jobId: record.job.id,
        workspaceId: record.job.workspaceId,
        jdText,
        criteria: generated.criteria,
        jobUpdates: {
          unresolvedTechnicalGaps,
          assumptionsUsed: false,
          assumptionsList: [],
        },
      })
      status = 'completed'
      submittedAt = new Date()
    } catch {
      // Keep the conversation open; the manager can continue and retry.
      contextSufficient = false
    }
  }

  const [updatedForm] = await db
    .update(managerIntakeForms)
    .set({
      messages,
      contextSufficient,
      status,
      submittedAt,
      updatedAt: new Date(),
    })
    .where(eq(managerIntakeForms.token, token))
    .returning()

  return NextResponse.json({
    ok: true,
    form: serializeManagerIntakeForm(updatedForm, record.job.title, record.job.uiLanguage),
    contextSufficient,
    completed: status === 'completed',
  })
}