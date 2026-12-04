// Pure, framework-free helpers for synthesizing a candidate's Decision Card
// (Ticket 08). No server-only imports and no I/O so the same functions back
// the API routes, the client views, and the unit tests.

import type {
  CandidateAssessment,
  CriterionResult,
  DecisionRecommendation,
  ScreeningAnswerRating,
  ScreeningCall,
  ScreeningCallStatus,
  ScreeningQuestion,
} from '@/db/schema'

export interface DecisionCardFacts {
  effectiveOverallMatch: number
  aiOverallMatch: number
  verifiedSkills: string[]
  openRisks: string[]
  missingMustHaves: string[]
  defaultRecommendation: DecisionRecommendation
  screeningCallStatus: ScreeningCallStatus
}

export interface DecisionCardView {
  id: string
  candidateId: string
  jobId: string
  effectiveOverallMatch: number
  aiOverallMatch: number
  verifiedSkills: string[]
  openRisks: string[]
  hrNotes: string
  recommendation: DecisionRecommendation
  recommendationSummary: string
  screeningCallStatus: ScreeningCallStatus
  isShortlisted: boolean
  createdAt: string
  updatedAt: string
}

export interface DeriveDecisionCardInput {
  assessment: Pick<
    CandidateAssessment,
    'effectiveOverallMatch' | 'aiOverallMatch' | 'claimedItems' | 'missingMustHaves' | 'criterionResults'
  >
  screeningCall?: Pick<ScreeningCall, 'status' | 'questions'> | null
}

function normalizeItem(value: string): string {
  return value.trim().toLowerCase()
}

function isVerifiedRating(rating: ScreeningAnswerRating): boolean {
  return rating === 'strong' || rating === 'acceptable'
}

/** Map of normalized claimed item / criterion name -> rating from Verification Questions. */
function verifiedClaimedMap(questions: ScreeningQuestion[]): Map<string, ScreeningAnswerRating> {
  const map = new Map<string, ScreeningAnswerRating>()
  for (const question of questions) {
    if (question.kind !== 'verification' || !question.claimedItem) continue
    const key = normalizeItem(question.claimedItem)
    if (!key) continue
    // Strong/acceptable takes precedence over weak/unrated if multiple questions exist.
    const existing = map.get(key)
    if (isVerifiedRating(question.rating) || existing === undefined) {
      map.set(key, question.rating)
    }
  }
  return map
}

function isClaimedVerified(
  item: string,
  criterionResults: CriterionResult[],
  verifiedMap: Map<string, ScreeningAnswerRating>,
): boolean {
  const normalized = normalizeItem(item)
  if (!normalized) return false
  if (isVerifiedRating(verifiedMap.get(normalized) ?? null)) return true

  // Also check if any Claimed criterion matches this item or vice versa.
  for (const result of criterionResults) {
    if (result.effectiveEvidenceLevel !== 'Claimed') continue
    const critNorm = normalizeItem(result.criterionName)
    if (critNorm === normalized || critNorm.includes(normalized) || normalized.includes(critNorm)) {
      if (isVerifiedRating(verifiedMap.get(critNorm) ?? null)) return true
    }
  }
  return false
}

/**
 * Pure builder that derives verified skills, unresolved Open Risk items, and
 * the baseline recommendation from the candidate's assessment and Screening Call.
 */
export function deriveDecisionCardFacts(input: DeriveDecisionCardInput): DecisionCardFacts {
  const { assessment, screeningCall } = input
  const criterionResults = assessment.criterionResults ?? []
  const questions = screeningCall?.questions ?? []
  const verifiedMap = verifiedClaimedMap(questions)

  const verifiedSkills: string[] = []
  const seenVerified = new Set<string>()
  const pushVerified = (skill: string) => {
    const trimmed = skill.trim()
    if (!trimmed) return
    const key = normalizeItem(trimmed)
    if (seenVerified.has(key)) return
    seenVerified.add(key)
    verifiedSkills.push(trimmed)
  }

  // 1. Demonstrated criterion names are verified skills.
  for (const result of criterionResults) {
    if (result.effectiveEvidenceLevel === 'Demonstrated') {
      pushVerified(result.criterionName)
    }
  }

  // 2. Collect all Claimed items (both flat claimedItems and Claimed criteria).
  const allClaimedItems: string[] = []
  const seenClaimed = new Set<string>()
  const pushClaimed = (item: string) => {
    const trimmed = item.trim()
    if (!trimmed) return
    const key = normalizeItem(trimmed)
    if (seenClaimed.has(key)) return
    seenClaimed.add(key)
    allClaimedItems.push(trimmed)
  }

  for (const item of assessment.claimedItems ?? []) {
    pushClaimed(item)
  }
  for (const result of criterionResults) {
    if (result.effectiveEvidenceLevel === 'Claimed') {
      pushClaimed(result.criterionName)
    }
  }

  // 3. Partition Claimed items/criteria into verifiedSkills vs openRisks.
  const unresolvedClaimedRisks: string[] = []
  for (const item of allClaimedItems) {
    if (isClaimedVerified(item, criterionResults, verifiedMap)) {
      pushVerified(item)
    } else {
      unresolvedClaimedRisks.push(item)
    }
  }

  // 4. Unresolved Open Risk items = missingMustHaves + Claimed items/criteria
  //    NOT yet verified as strong/acceptable (or rated weak).
  const openRisks: string[] = []
  const seenRisks = new Set<string>()
  const pushRisk = (risk: string) => {
    const trimmed = risk.trim()
    if (!trimmed) return
    const key = normalizeItem(trimmed)
    if (seenRisks.has(key)) return
    seenRisks.add(key)
    openRisks.push(trimmed)
  }

  for (const missing of assessment.missingMustHaves ?? []) {
    pushRisk(missing)
  }
  for (const risk of unresolvedClaimedRisks) {
    pushRisk(risk)
  }

  const missingMustHaves = (assessment.missingMustHaves ?? []).filter((m) => m.trim().length > 0)
  const effectiveOverallMatch = assessment.effectiveOverallMatch
  const aiOverallMatch = assessment.aiOverallMatch
  const screeningCallStatus: ScreeningCallStatus = screeningCall?.status ?? 'not_started'

  let defaultRecommendation: DecisionRecommendation
  if (missingMustHaves.length === 0 && effectiveOverallMatch >= 70) {
    defaultRecommendation = 'nominate'
  } else if (effectiveOverallMatch >= 45 || openRisks.length > 0) {
    defaultRecommendation = 'hold'
  } else {
    defaultRecommendation = 'do_not_advance'
  }

  return {
    effectiveOverallMatch,
    aiOverallMatch,
    verifiedSkills,
    openRisks,
    missingMustHaves,
    defaultRecommendation,
    screeningCallStatus,
  }
}

/** Safe, deterministic summary fallback (used if live AI generation is skipped or fails). */
export function deterministicDecisionCardSummary(
  uiLanguage: string,
  facts: DecisionCardFacts,
  hrNotes?: string | null,
): string {
  const notes = (hrNotes ?? '').trim()
  const verifiedCount = facts.verifiedSkills.length
  const riskCount = facts.openRisks.length

  if (uiLanguage === 'ar') {
    const recText =
      facts.defaultRecommendation === 'nominate'
        ? 'التوصية بالترشيح'
        : facts.defaultRecommendation === 'hold'
          ? 'التوصية بالإبقاء قيد المراجعة'
          : 'التوصية بعدم التقديم'
    const parts = [
      `${recText} بنسبة تطابق ${facts.effectiveOverallMatch}%.`,
      verifiedCount > 0
        ? `تم التحقق من ${verifiedCount} مهارة عبر الأدلة ومكالمة الفرز.`
        : 'لم يتم التحقق من مهارات محددة بعد.',
      riskCount > 0
        ? `لا تزال هناك ${riskCount} مخاطر مفتوحة تتطلب المتابعة.`
        : 'لا توجد مخاطر مفتوحة مسجلة.',
    ]
    if (notes) parts.push(`ملاحظات الموارد البشرية: ${notes}`)
    return parts.join(' ')
  }

  const recText =
    facts.defaultRecommendation === 'nominate'
      ? 'Recommendation: Nominate'
      : facts.defaultRecommendation === 'hold'
        ? 'Recommendation: Hold for review'
        : 'Recommendation: Do not advance'
  const parts = [
    `${recText} with an effective match of ${facts.effectiveOverallMatch}%.`,
    verifiedCount > 0
      ? `${verifiedCount} skill${verifiedCount === 1 ? '' : 's'} verified via CV evidence and Screening Call.`
      : 'No specific skills verified yet.',
    riskCount > 0
      ? `${riskCount} Open Risk item${riskCount === 1 ? '' : 's'} remain unresolved.`
      : 'No unresolved Open Risk items recorded.',
  ]
  if (notes) parts.push(`HR Notes: ${notes}`)
  return parts.join(' ')
}