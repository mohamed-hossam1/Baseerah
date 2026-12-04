import { notFound, redirect } from 'next/navigation'
import { serializeAssessment } from '@/lib/candidates'
import { loadDecisionCard, serializeDecisionCard } from '@/lib/decision-card-store'
import { loadOwnedJob, requireUser } from '@/lib/jobs'
import {
  loadCandidateAssessment,
  loadOwnedCandidate,
  loadScoreOverrides,
  loadScreeningCall,
  serializeScoreOverride,
  serializeScreeningCall,
} from '@/lib/screening'
import { hasLocale } from '@/lib/i18n'
import ScreeningCallView from '@/components/ScreeningCallView'

export default async function ScreeningCallPage({
  params,
}: {
  params: Promise<{ lang: string; jobId: string; candidateId: string }>
}) {
  const { lang, jobId, candidateId } = await params
  const user = await requireUser()
  if (!user) redirect(`/${hasLocale(lang) ? lang : 'ar'}/signin`)

  // Strict workspace isolation: the job and candidate are only ever loaded for
  // their owner, so user.id === workspaceId is enforced on every query.
  const job = await loadOwnedJob(jobId, user.id)
  if (!job) notFound()

  const candidate = await loadOwnedCandidate(jobId, candidateId, user.id)
  if (!candidate) notFound()

  const assessment = await loadCandidateAssessment(candidateId, user.id)
  if (!assessment) notFound()

  const [screeningCall, overrides, decisionCard] = await Promise.all([
    loadScreeningCall(jobId, candidateId, user.id),
    loadScoreOverrides(jobId, candidateId, user.id),
    loadDecisionCard(candidateId, user.id),
  ])

  return (
    <ScreeningCallView
      key={candidate.id}
      email={user.email ?? null}
      job={{ id: job.id, title: job.title, uiLanguage: job.uiLanguage }}
      candidate={{ id: candidate.id, fileName: candidate.fileName }}
      initialAssessment={serializeAssessment(assessment)}
      initialScreeningCall={screeningCall ? serializeScreeningCall(screeningCall) : null}
      initialOverrides={overrides.map(serializeScoreOverride)}
      initialDecisionCard={decisionCard ? serializeDecisionCard(decisionCard) : null}
    />
  )
}