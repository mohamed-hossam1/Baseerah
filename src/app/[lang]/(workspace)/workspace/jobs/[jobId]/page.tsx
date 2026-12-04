import { notFound, redirect } from 'next/navigation'
import { loadRankedCandidates, serializeCandidate } from '@/lib/candidates'
import { loadActiveShortlistLink, loadDecisionCardMap } from '@/lib/decision-card-store'
import { loadIntakeMessages, loadLatestMatrix, loadOwnedJob, requireUser } from '@/lib/jobs'
import { loadLatestManagerIntakeForm } from '@/lib/manager-intake'
import { loadOverrideCountMap, loadScreeningCallStatusMap } from '@/lib/screening'
import { hasLocale } from '@/lib/i18n'
import JobDetailView from '@/components/JobDetailView'

export default async function JobDetailPage({ params }: { params: Promise<{ lang: string; jobId: string }> }) {
  const { lang, jobId } = await params
  const user = await requireUser()
  if (!user) redirect(`/${hasLocale(lang) ? lang : 'ar'}/signin`)

  const job = await loadOwnedJob(jobId, user.id)
  if (!job) notFound()

  const [messages, latest, managerForm, rankedCandidates, screeningStatus, overrideCounts, decisionCardMap, shortlistLink] =
    await Promise.all([
      loadIntakeMessages(jobId, user.id),
      loadLatestMatrix(jobId, user.id),
      loadLatestManagerIntakeForm(jobId, user.id),
      loadRankedCandidates(jobId, user.id),
      loadScreeningCallStatusMap(jobId, user.id),
      loadOverrideCountMap(jobId, user.id),
      loadDecisionCardMap(jobId, user.id),
      loadActiveShortlistLink(jobId, user.id),
    ])

  return (
    <JobDetailView
      key={job.id}
      email={user.email ?? null}
      initialShortlistUrl={shortlistLink ? `/s/${shortlistLink.token}` : ''}
      job={{
        id: job.id,
        title: job.title,
        status: job.status,
        uiLanguage: job.uiLanguage,
        jdText: job.jdText,
        aiDisclosure: job.aiDisclosure,
        intakeSummary: job.intakeSummary,
        unresolvedTechnicalGaps: job.unresolvedTechnicalGaps ?? [],
        assumptionsUsed: job.assumptionsUsed,
        assumptionsList: job.assumptionsList ?? [],
        approvedMatrixVersion: job.approvedMatrixVersion,
        approvedAt: job.approvedAt ? job.approvedAt.toISOString() : null,
      }}
      initialMessages={messages.map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        createdAt: m.createdAt.toISOString(),
      }))}
      initialMatrix={
        latest
          ? {
              id: latest.matrix.id,
              version: latest.matrix.version,
              isApproved: latest.matrix.isApproved,
              approvedAt: latest.matrix.approvedAt ? latest.matrix.approvedAt.toISOString() : null,
              criteria: latest.criteria.map((c) => ({
                id: c.id,
                name: c.name,
                requirementType: c.requirementType,
                weight: c.weight,
                expectedLevel: c.expectedLevel,
                sortOrder: c.sortOrder,
              })),
            }
          : null
      }
      initialManagerForm={managerForm}
      initialCandidates={rankedCandidates.map(({ candidate, assessment }) =>
        serializeCandidate(
          candidate,
          assessment,
          {
            status: screeningStatus[candidate.id] ?? 'not_started',
            overridesCount: overrideCounts[candidate.id] ?? 0,
          },
          decisionCardMap[candidate.id] ?? null,
        ),
      )}
    />
  )
}