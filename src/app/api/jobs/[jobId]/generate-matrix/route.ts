import { NextResponse } from 'next/server'
import { and, eq } from 'drizzle-orm'
import { db } from '@/db'
import { criteria, evaluationMatrices, jobs } from '@/db/schema'
import { generateMatrix } from '@/lib/ai/tasks'
import { loadIntakeMessages, loadLatestMatrix, loadOwnedJob, nextMatrixVersion, requireUser } from '@/lib/jobs'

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
  const transcript = history.map((m) => `${m.role === 'user' ? 'HR' : 'Consultant'}: ${m.content}`).join('\n')

  let result: Awaited<ReturnType<typeof generateMatrix>>
  try {
    result = await generateMatrix({
      language: job.uiLanguage,
      jobTitle: job.title,
      intakeSummary: job.intakeSummary ?? '',
      transcript,
    })
  } catch {
    return NextResponse.json({ ok: false, error: 'generation_failed' }, { status: 502 })
  }

  const jdText = job.aiDisclosure ? result.jdText + disclosureFooter(job.uiLanguage) : result.jdText
  const version = await nextMatrixVersion(jobId, user.id)

  const { matrix, criteria: savedCriteria } = await db.transaction(async (tx) => {
    const [createdMatrix] = await tx
      .insert(evaluationMatrices)
      .values({ jobId, workspaceId: user.id, version, isApproved: false })
      .returning()

    const inserted = await tx
      .insert(criteria)
      .values(
        result.criteria.map((criterion, index) => ({
          matrixId: createdMatrix.id,
          jobId,
          workspaceId: user.id,
          name: criterion.name,
          requirementType: criterion.requirementType,
          weight: criterion.weight,
          expectedLevel: criterion.expectedLevel,
          sortOrder: index,
        })),
      )
      .returning()

    await tx
      .update(jobs)
      .set({ jdText, status: 'draft', updatedAt: new Date() })
      .where(and(eq(jobs.id, jobId), eq(jobs.workspaceId, user.id)))

    return { matrix: createdMatrix, criteria: inserted }
  })

  const [updatedJob] = await db
    .select()
    .from(jobs)
    .where(and(eq(jobs.id, jobId), eq(jobs.workspaceId, user.id)))
    .limit(1)

  const latest = await loadLatestMatrix(jobId, user.id)

  return NextResponse.json({ ok: true, job: updatedJob, matrix: latest ?? { matrix, criteria: savedCriteria } })
}