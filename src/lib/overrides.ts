// Pure, framework-free helpers for human-in-the-loop score overrides (Ticket 07).
// No server-only imports and no I/O so the same functions back the API route and
// the unit tests. The original AI assessment is never mutated: overrides only
// ever change the `effective*` fields and the derived missing must-have list.

import type { CriterionResult, EvidenceLevel } from '@/db/schema'
import { deriveMissingMustHaves } from '@/lib/ai/cv-evaluator'

/** The subset of a candidate assessment that an override is allowed to change. */
export interface OverrideAssessmentState {
  aiOverallMatch: number
  effectiveOverallMatch: number
  criterionResults: CriterionResult[]
  missingMustHaves: string[]
}

/**
 * Validate a human-supplied override reason. Returns the trimmed reason when it
 * is a non-empty string, otherwise `null` (the caller must reject the request).
 */
export function validateOverrideReason(reason: unknown): string | null {
  if (typeof reason !== 'string') return null
  const trimmed = reason.trim()
  return trimmed.length > 0 ? trimmed : null
}

function clampMatch(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.min(100, Math.max(0, Math.round(value)))
}

/**
 * Apply an overall-match override. `aiOverallMatch` is preserved untouched; only
 * `effectiveOverallMatch` changes, so the original AI score stays visible.
 */
export function applyOverallMatchOverride(
  state: OverrideAssessmentState,
  newValue: number,
): OverrideAssessmentState {
  return { ...state, effectiveOverallMatch: clampMatch(newValue) }
}

/**
 * Apply a per-criterion evidence override. `aiEvidenceLevel` on every criterion
 * is preserved; only the targeted criterion's `effectiveEvidenceLevel` changes,
 * and `missingMustHaves` is recomputed so the decision card stays consistent.
 */
export function applyCriterionEvidenceOverride(
  state: OverrideAssessmentState,
  criterionId: string,
  newLevel: EvidenceLevel,
): OverrideAssessmentState {
  const criterionResults = state.criterionResults.map((result) =>
    result.criterionId === criterionId ? { ...result, effectiveEvidenceLevel: newLevel } : result,
  )
  return {
    ...state,
    criterionResults,
    missingMustHaves: deriveMissingMustHaves(criterionResults),
  }
}

/** Look up a criterion result by id (used to build the audit entry). */
export function findCriterionResult(
  state: OverrideAssessmentState,
  criterionId: string,
): CriterionResult | null {
  return state.criterionResults.find((result) => result.criterionId === criterionId) ?? null
}