import { NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '@/db'
import { managerIntakeForms } from '@/db/schema'
import { generateMatrix } from '@/lib/ai/tasks'
import { loadManagerIntakeFormByToken, loadManagerIntakeFormRecordByToken, serializeManagerIntakeForm } from '@/lib/manager-intake'
import { persistMatrixDraft } from '@/lib/matrix-persistence'

export const runtime = 'nodejs'

const answerSchema = z.object({
  questionId: z.string().trim().min(1).max(100),
  answer: z.string().trim().min(1).max(4000),
})

const bodySchema = z.object({
  answers: z.array(answerSchema).max(10),
})

function disclosureFooter(language: string): string {
  return language === 'ar'
    ? '\n\n---\nإشعار الشفافية: يستخدم فحص هذا الدور أدوات مساعدة بالذكاء الاصطناعي لتقييم السير الذاتية وفق المعايير أعلاه، ويُقيَّم المرشحون بناءً على الأدلة المُثبتة فقط.'
    : "\n\n---\nAI-assisted screening notice: This role's screening uses AI-assisted tools to evaluate CVs against the criteria above. Candidates are assessed on demonstrated evidence only."
}

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const form = await loadManagerIntakeFormByToken(token)
  if (!form) return NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 })

  return NextResponse.json({ ok: true, form })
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
  if (!parsed.success) return NextResponse.json({ ok: false, error: 'invalid_answers' }, { status: 400 })

  const answersById = new Map(parsed.data.answers.map((item) => [item.questionId, item.answer]))
  const missing = record.form.questions.some((question) => !answersById.get(question.id)?.trim())
  if (missing) return NextResponse.json({ ok: false, error: 'missing_answers' }, { status: 400 })

  const managerAnswers = record.form.questions.map((question) => ({
    question: question.question,
    answer: answersById.get(question.id)?.trim() ?? '',
  }))

  let jdText: string
  let criteria: { name: string; requirementType: 'must_have' | 'nice_to_have'; weight: number; expectedLevel: string }[]
  try {
    const result = await generateMatrix({
      language: record.job.uiLanguage,
      jobTitle: record.job.title,
      intakeSummary: record.job.intakeSummary ?? '',
      transcript: '',
      managerAnswers,
    })
    jdText = record.job.aiDisclosure ? result.jdText + disclosureFooter(record.job.uiLanguage) : result.jdText
    criteria = result.criteria
  } catch {
    return NextResponse.json({ ok: false, error: 'generation_failed' }, { status: 502 })
  }

  const now = new Date()
  await persistMatrixDraft({
    jobId: record.job.id,
    workspaceId: record.job.workspaceId,
    jdText,
    criteria,
    jobUpdates: {
      unresolvedTechnicalGaps: [],
      assumptionsUsed: false,
      assumptionsList: [],
    },
  })

  const [updatedForm] = await db
    .update(managerIntakeForms)
    .set({
      answers: parsed.data.answers,
      status: 'completed',
      submittedAt: now,
      updatedAt: now,
    })
    .where(eq(managerIntakeForms.token, token))
    .returning()

  return NextResponse.json({
    ok: true,
    form: serializeManagerIntakeForm(updatedForm, record.job.title, record.job.uiLanguage),
  })
}