import { randomBytes } from 'node:crypto'
import { NextResponse } from 'next/server'
import { db } from '@/db'
import { managerIntakeForms } from '@/db/schema'
import { generateManagerIntakeQuestions } from '@/lib/ai/tasks'
import { loadIntakeMessages, loadOwnedJob, requireUser } from '@/lib/jobs'
import { serializeManagerIntakeForm } from '@/lib/manager-intake'

export const runtime = 'nodejs'

function fallbackQuestions(language: string, gaps: string[], jobTitle: string) {
  const isAr = language === 'ar'
  const generic = isAr
    ? [
        {
          question: 'ما هي التقنيات الأساسية التي يجب أن يتقنها المرشح في هذا الدور؟',
          suggestedAnswer: `يفضّل أن يتقن المرشح لدور ${jobTitle} لغة برمجة رئيسية وإطار عمل شائعًا وقواعد بيانات، مع خبرة عملية مثبتة في مشاريع حقيقية.`,
        },
        {
          question: 'ما المستوى التقني المطلوب، وما المسؤوليات المعمارية أو القيادية المتوقعة؟',
          suggestedAnswer: `مستوى متوسط إلى متقدم، مع قدرة على اتخاذ قرارات تقنية ومراجعة الكود، وتحمل مسؤولية جودة الحلول في نطاق ${jobTitle}.`,
        },
      ]
    : [
        {
          question: 'Which core technologies must the candidate master for this role?',
          suggestedAnswer: `A strong ${jobTitle} should master one primary language, a common framework, and databases, with hands-on experience proven on real projects.`,
        },
        {
          question: 'What technical level, architecture ownership, or leadership scope is expected?',
          suggestedAnswer: `Mid-to-senior level, able to make technical decisions, review code, and own the quality of solutions within the ${jobTitle} scope.`,
        },
      ]

  const gapQuestions = gaps.slice(0, 4).map((gap) => ({
    question: gap,
    suggestedAnswer: isAr
      ? `الاقتراح لدور ${jobTitle}: اعتماد الخيارات التقنية الشائعة في السوق لهذا الدور، مع توضيح المستوى والخبرة المطلوبة أثناء المقابلة.`
      : `Suggested answer for ${jobTitle}: adopt the market-standard technical choices for this role, and clarify the required level and hands-on experience during the interview.`,
  }))

  const selected = [...gapQuestions]
  for (const item of generic) {
    if (selected.length >= 2) break
    if (!selected.some((entry) => entry.question === item.question)) selected.push(item)
  }
  return selected.slice(0, 4).map((item, index) => ({ id: `q${index + 1}`, ...item }))
}

export async function POST(_request: Request, { params }: { params: Promise<{ jobId: string }> }) {
  const user = await requireUser()
  if (!user) return NextResponse.json({ ok: false, error: 'unauthenticated' }, { status: 401 })

  const { jobId } = await params
  const job = await loadOwnedJob(jobId, user.id)
  if (!job) return NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 })

  const history = await loadIntakeMessages(jobId, user.id)
  const transcript = history.map((message) => `${message.role === 'user' ? 'HR' : 'Consultant'}: ${message.content}`).join('\n')

  let questions: { id: string; question: string; hint?: string; suggestedAnswer?: string }[]
  try {
    const result = await generateManagerIntakeQuestions({
      language: job.uiLanguage,
      jobTitle: job.title,
      intakeSummary: job.intakeSummary ?? '',
      transcript,
      unresolvedTechnicalGaps: job.unresolvedTechnicalGaps ?? [],
    })
    questions = result.questions.map((item, index) => ({
      id: `q${index + 1}`,
      question: item.question,
      ...(item.hint ? { hint: item.hint } : {}),
      ...(item.suggestedAnswer ? { suggestedAnswer: item.suggestedAnswer } : {}),
    }))
  } catch {
    questions = fallbackQuestions(job.uiLanguage, job.unresolvedTechnicalGaps ?? [], job.title)
  }

  const token = randomBytes(24).toString('base64url')
  const [form] = await db
    .insert(managerIntakeForms)
    .values({
      jobId,
      workspaceId: user.id,
      token,
      questions,
      answers: [],
      status: 'pending',
    })
    .returning()

  return NextResponse.json({
    ok: true,
    form: serializeManagerIntakeForm(form, job.title, job.uiLanguage),
    url: `/m/${token}`,
  })
}