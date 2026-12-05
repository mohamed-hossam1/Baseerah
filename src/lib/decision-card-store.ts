import 'server-only'

import { and, desc, eq } from 'drizzle-orm'
import { db } from '@/db'
import {
  candidates,
  decisionCards,
  jobs,
  shortlistLinks,
  type CandidateAssessment,
  type DecisionCard,
  type ScreeningCall,
  type ShortlistLink,
} from '@/db/schema'
import {
  deriveDecisionCardFacts,
  deterministicDecisionCardSummary,
  type DecisionCardView,
} from '@/lib/decision-card'
import { synthesizeDecisionCardSummary } from '@/lib/ai/decision-card'
import { extractCandidateContact } from '@/lib/cv/contact-extractor'
import { liteparseParser } from '@/lib/cv/liteparse-parser'
import { downloadCvBytes } from '@/lib/storage'

export function serializeDecisionCard(row: DecisionCard): DecisionCardView {
  return {
    id: row.id,
    candidateId: row.candidateId,
    jobId: row.jobId,
    effectiveOverallMatch: row.effectiveOverallMatch,
    aiOverallMatch: row.aiOverallMatch,
    verifiedSkills: row.verifiedSkills ?? [],
    openRisks: row.openRisks ?? [],
    hrNotes: row.hrNotes ?? '',
    recommendation: row.recommendation,
    recommendationSummary: row.recommendationSummary,
    screeningCallStatus: row.screeningCallStatus,
    isShortlisted: row.isShortlisted,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

export async function loadDecisionCard(
  candidateId: string,
  workspaceId: string,
): Promise<DecisionCard | null> {
  const [row] = await db
    .select()
    .from(decisionCards)
    .where(and(eq(decisionCards.candidateId, candidateId), eq(decisionCards.workspaceId, workspaceId)))
    .limit(1)
  return row ?? null
}

/** Map of candidateId -> DecisionCard for a whole job. */
export async function loadDecisionCardMap(
  jobId: string,
  workspaceId: string,
): Promise<Record<string, DecisionCard>> {
  const rows = await db
    .select()
    .from(decisionCards)
    .where(and(eq(decisionCards.jobId, jobId), eq(decisionCards.workspaceId, workspaceId)))
  const map: Record<string, DecisionCard> = {}
  for (const row of rows) map[row.candidateId] = row
  return map
}

export async function loadActiveShortlistLink(jobId: string, workspaceId: string): Promise<ShortlistLink | null> {
  const [row] = await db
    .select()
    .from(shortlistLinks)
    .where(
      and(
        eq(shortlistLinks.jobId, jobId),
        eq(shortlistLinks.workspaceId, workspaceId),
        eq(shortlistLinks.isActive, true),
      ),
    )
    .limit(1)
  return row ?? null
}

export async function loadShortlistLinkRecordByToken(
  token: string,
): Promise<{ link: ShortlistLink; jobTitle: string; uiLanguage: string; aiDisclosure: boolean } | null> {
  const [row] = await db
    .select({ link: shortlistLinks, jobTitle: jobs.title, uiLanguage: jobs.uiLanguage, aiDisclosure: jobs.aiDisclosure })
    .from(shortlistLinks)
    .innerJoin(jobs, eq(shortlistLinks.jobId, jobs.id))
    .where(and(eq(shortlistLinks.token, token), eq(shortlistLinks.isActive, true)))
    .limit(1)

  return row ?? null
}

/**
 * Synthesize or refresh a candidate's Decision Card from their current
 * assessment and Screening Call. Pass `skipAiSummary: true` when called from
 * quick toggles (e.g. rating a question or shortlist toggle).
 */
export async function refreshDecisionCardForCandidate(params: {
  jobId: string
  candidateId: string
  workspaceId: string
  jobTitle: string
  uiLanguage: string
  assessment: CandidateAssessment
  screeningCall: ScreeningCall | null
  isShortlisted?: boolean
  skipAiSummary?: boolean
}): Promise<DecisionCard> {
  const {
    jobId,
    candidateId,
    workspaceId,
    jobTitle,
    uiLanguage,
    assessment,
    screeningCall,
    isShortlisted,
    skipAiSummary,
  } = params

  const existing = await loadDecisionCard(candidateId, workspaceId)
  const facts = deriveDecisionCardFacts({ assessment, screeningCall })
  const hrNotes = screeningCall?.generalNotes ?? existing?.hrNotes ?? ''
  const shortlisted = isShortlisted ?? existing?.isShortlisted ?? false
  const now = new Date()

  const summary = skipAiSummary
    ? (existing?.recommendationSummary ?? deterministicDecisionCardSummary(uiLanguage, facts, hrNotes))
    : await synthesizeDecisionCardSummary({ jobTitle, uiLanguage, facts, hrNotes })

  const values = {
    candidateId,
    jobId,
    workspaceId,
    effectiveOverallMatch: facts.effectiveOverallMatch,
    aiOverallMatch: facts.aiOverallMatch,
    verifiedSkills: facts.verifiedSkills,
    openRisks: facts.openRisks,
    hrNotes,
    recommendation: facts.defaultRecommendation,
    recommendationSummary: summary,
    screeningCallStatus: facts.screeningCallStatus,
    isShortlisted: shortlisted,
    updatedAt: now,
  }

  const [saved] = await db
    .insert(decisionCards)
    .values(values)
    .onConflictDoUpdate({
      target: decisionCards.candidateId,
      set: {
        effectiveOverallMatch: values.effectiveOverallMatch,
        aiOverallMatch: values.aiOverallMatch,
        verifiedSkills: values.verifiedSkills,
        openRisks: values.openRisks,
        hrNotes: values.hrNotes,
        recommendation: values.recommendation,
        recommendationSummary: values.recommendationSummary,
        screeningCallStatus: values.screeningCallStatus,
        isShortlisted: values.isShortlisted,
        updatedAt: now,
      },
    })
    .returning()

  return saved
}

export interface PublicShortlistCandidateContact {
  name: string | null
  email: string | null
  phone: string | null
  linkedin: string | null
}

export interface PublicShortlistCandidate {
  candidateId: string
  rank: number
  anonymizedLabel: string
  fileName: string
  mimeType: string
  contact: PublicShortlistCandidateContact
  cvUrl: string
  effectiveOverallMatch: number
  aiOverallMatch: number
  recommendation: DecisionCard['recommendation']
  recommendationSummary: string
  verifiedSkills: string[]
  openRisks: string[]
  hrNotes: string
  screeningCallStatus: DecisionCard['screeningCallStatus']
}

export interface PublicShortlistData {
  jobTitle: string
  uiLanguage: string
  aiDisclosure: boolean
  shortlistedCount: number
  candidates: PublicShortlistCandidate[]
}

const ANONYMIZED_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P']

async function backfillShortlistCandidateContact(row: {
  candidateId: string
  fileName: string
  mimeType: string
  storagePath: string
  contactName: string | null
  contactEmail: string | null
  contactPhone: string | null
  contactLinkedin: string | null
}): Promise<PublicShortlistCandidateContact> {
  if (
    row.contactName == null &&
    row.contactEmail == null &&
    row.contactPhone == null &&
    row.contactLinkedin == null &&
    row.storagePath.trim().length > 0
  ) {
    try {
      const bytes = await downloadCvBytes(row.storagePath)
      const parsed = await liteparseParser({
        bytes,
        mimeType: row.mimeType,
        fileName: row.fileName,
      })
      if (parsed.ok) {
        const extracted = extractCandidateContact(parsed.text)
        await db
          .update(candidates)
          .set({
            contactName: extracted.name,
            contactEmail: extracted.email,
            contactPhone: extracted.phone,
            contactLinkedin: extracted.linkedin,
            updatedAt: new Date(),
          })
          .where(eq(candidates.id, row.candidateId))
        return {
          name: extracted.name,
          email: extracted.email,
          phone: extracted.phone,
          linkedin: extracted.linkedin,
        }
      }
    } catch {
      // Best-effort backfill: never break shortlist rendering if storage/parse is unreachable.
    }
  }

  return {
    name: row.contactName ?? null,
    email: row.contactEmail ?? null,
    phone: row.contactPhone ?? null,
    linkedin: row.contactLinkedin ?? null,
  }
}

/**
 * Load public, strictly anonymized shortlist data for a valid token.
 * Never selects or returns workspaceId, HR email, raw CV text, or
 * any non-shortlisted candidates.
 */
export async function loadPublicShortlistByToken(token: string): Promise<PublicShortlistData | null> {
  const record = await loadShortlistLinkRecordByToken(token)
  if (!record) return null

  const rows = await db
    .select({
      candidateId: candidates.id,
      fileName: candidates.fileName,
      mimeType: candidates.mimeType,
      storagePath: candidates.storagePath,
      contactName: candidates.contactName,
      contactEmail: candidates.contactEmail,
      contactPhone: candidates.contactPhone,
      contactLinkedin: candidates.contactLinkedin,
      effectiveOverallMatch: decisionCards.effectiveOverallMatch,
      aiOverallMatch: decisionCards.aiOverallMatch,
      recommendation: decisionCards.recommendation,
      recommendationSummary: decisionCards.recommendationSummary,
      verifiedSkills: decisionCards.verifiedSkills,
      openRisks: decisionCards.openRisks,
      hrNotes: decisionCards.hrNotes,
      screeningCallStatus: decisionCards.screeningCallStatus,
      createdAt: decisionCards.createdAt,
    })
    .from(decisionCards)
    .innerJoin(candidates, eq(decisionCards.candidateId, candidates.id))
    .where(
      and(
        eq(decisionCards.jobId, record.link.jobId),
        eq(decisionCards.workspaceId, record.link.workspaceId),
        eq(decisionCards.isShortlisted, true),
      ),
    )
    .orderBy(desc(decisionCards.effectiveOverallMatch), desc(decisionCards.createdAt))

  const contacts = await Promise.all(rows.map((row) => backfillShortlistCandidateContact(row)))

  const shortlisted: PublicShortlistCandidate[] = rows.map((row, index) => ({
    candidateId: row.candidateId,
    rank: index + 1,
    anonymizedLabel: ANONYMIZED_LETTERS[index] ?? String(index + 1),
    fileName: row.fileName,
    mimeType: row.mimeType,
    contact: contacts[index]!,
    cvUrl: `/api/shortlist/${token}/candidates/${row.candidateId}/cv`,
    effectiveOverallMatch: row.effectiveOverallMatch,
    aiOverallMatch: row.aiOverallMatch,
    recommendation: row.recommendation,
    recommendationSummary: row.recommendationSummary,
    verifiedSkills: row.verifiedSkills ?? [],
    openRisks: row.openRisks ?? [],
    hrNotes: row.hrNotes ?? '',
    screeningCallStatus: row.screeningCallStatus,
  }))

  return {
    jobTitle: record.jobTitle,
    uiLanguage: record.uiLanguage,
    aiDisclosure: record.aiDisclosure,
    shortlistedCount: shortlisted.length,
    candidates: shortlisted,
  }
}

export type { DecisionCardView }