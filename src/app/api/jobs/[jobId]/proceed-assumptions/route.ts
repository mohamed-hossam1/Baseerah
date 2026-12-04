import { NextResponse } from 'next/server'
import { and, eq } from 'drizzle-orm'
import { db } from '@/db'
import { managerIntakeForms } from '@/db/schema'
import { generateAssumptionsMatrix } from '@/lib/ai/tasks'
import { loadIntakeMessages, loadLatestMatrix, loadOwnedJob, requireUser } from '@/lib/jobs'
import { loadLatestManagerIntakeForm } from '@/lib/manager-intake'
import { persistMatrixDraft } from '@/lib/matrix-persistence'

export const runtime = 'nodejs'

function disclosureFooter(language: string): string {
  return language === 'ar'
    ? '\n\n---\nإشعار الشفافية: يستخدم فحص هذا الدور أدوات مساعدة بالذكاء الاصطناعي لتقييم السير الذاتية وفق المعايير أعلاه، ويُقيَّم المرشحون بناءً على الأدلة المُثبتة فقط.'
    : "\n\n---\nAI-assisted screening notice: This role's screening uses AI-assisted tools to evaluate CVs against the criteria above. Candidates are assessed on demonstrated evidence only."
}

export async function POST(_request: Request, { params }: { params: Promise<{ jobId: string }> }) {
  const user = await requireUser()
  if (!user) return NextResponse.json({ ok: false, error: 'unauthenticated' }, { status: 401 })

  const { jobId } = await params
  const job = await loadOwnedJob(jobId, user.id)
  if (!job) return NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 })

  const history = await loadIntakeMessages(jobId, user.id)
  const transcript = history.map((message) => `${message.role === 'user' ? 'HR' : 'Consultant'}: ${message.content}`).join('\n')

  let jdText: string
  let criteria: { name: string; requirementType: 'must_have' | 'nice_to_have'; weight: number; expectedLevel: string }[]
  let assumptions: string[]
  try {
    const result = await generateAssumptionsMatrix({
      language: job.uiLanguage,
      jobTitle: job.title,
      intakeSummary: job.intakeSummary ?? '',
      transcript,
      unresolvedTechnicalGaps: job.unresolvedTechnicalGaps ?? [],
    })
    jdText = job.aiDisclosure ? result.jdText + disclosureFooter(job.uiLanguage) : result.jdText
    criteria = result.criteria
    assumptions = result.assumptions
  } catch {
    return NextResponse.json({ ok: false, error: 'generation_failed' }, { status: 502 })
  }

  await persistMatrixDraft({
    jobId,
    workspaceId: user.id,
    jdText,
    criteria,
    jobUpdates: {
      assumptionsUsed: true,
      assumptionsList: assumptions,
      unresolvedTechnicalGaps: [],
    },
  })

  await db
    .update(managerIntakeForms)
    .set({ status: 'skipped_with_assumptions', updatedAt: new Date() })
    .where(and(eq(managerIntakeForms.jobId, jobId), eq(managerIntakeForms.status, 'pending')))

  const [latestMatrix, form] = await Promise.all([
    loadLatestMatrix(jobId, user.id),
    loadLatestManagerIntakeForm(jobId, user.id),
  ])

  return NextResponse.json({
    ok: true,
    job: {
      ...job,
      jdText,
      assumptionsUsed: true,
      assumptionsList: assumptions,
      unresolvedTechnicalGaps: [],
      status: 'draft',
    },
    matrix: latestMatrix,
    form,
  })
}