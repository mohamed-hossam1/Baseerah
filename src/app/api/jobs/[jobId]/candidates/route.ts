import { NextResponse } from 'next/server'
import { loadRankedCandidates, serializeCandidate } from '@/lib/candidates'
import { loadDecisionCardMap } from '@/lib/decision-card-store'
import { loadOwnedJob, requireUser } from '@/lib/jobs'

export const runtime = 'nodejs'

export async function GET(_request: Request, { params }: { params: Promise<{ jobId: string }> }) {
  const user = await requireUser()
  if (!user) return NextResponse.json({ ok: false, error: 'unauthenticated' }, { status: 401 })

  const { jobId } = await params
  const job = await loadOwnedJob(jobId, user.id)
  if (!job) return NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 })

  const [ranked, decisionCardMap] = await Promise.all([
    loadRankedCandidates(jobId, user.id),
    loadDecisionCardMap(jobId, user.id),
  ])

  return NextResponse.json({
    ok: true,
    candidates: ranked.map(({ candidate, assessment }) =>
      serializeCandidate(candidate, assessment, null, decisionCardMap[candidate.id] ?? null),
    ),
  })
}