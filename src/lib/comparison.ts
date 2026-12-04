// Pure, framework-free helpers for the side-by-side candidate comparison
// (Ticket 06). No server-only imports and no I/O so the same functions back the
// server page, the client view, and the unit tests.

export type EvidenceLevel = 'Demonstrated' | 'Claimed' | 'Not found'

export const MIN_COMPARE = 2
export const MAX_COMPARE = 4

/** Minimal per-criterion shape needed to compute Open Risk. Structurally
 *  compatible with `CriterionResult` from the database schema. */
export interface CriterionResultLike {
  criterionId: string
  criterionName: string
  requirementType: 'must_have' | 'nice_to_have'
  weight: number
  effectiveEvidenceLevel: EvidenceLevel
}

export type SelectionValidity = 'too_few' | 'valid' | 'too_many'

/** Validate a candidate selection count against the min-2 / max-4 rule. */
export function validateSelection(count: number): SelectionValidity {
  if (count < MIN_COMPARE) return 'too_few'
  if (count > MAX_COMPARE) return 'too_many'
  return 'valid'
}

/** True only when the selection is within [MIN_COMPARE, MAX_COMPARE]. */
export function canCompare(count: number): boolean {
  return validateSelection(count) === 'valid'
}

export interface ToggleSelectionResult {
  selected: string[]
  /** True when the toggle was refused because it would exceed MAX_COMPARE. */
  rejected: boolean
}

/**
 * Toggle a candidate id in a selection list. Adding is refused (rejected=true,
 * list unchanged) once MAX_COMPARE is reached; removing always succeeds.
 */
export function toggleSelection(selected: string[], id: string): ToggleSelectionResult {
  if (selected.includes(id)) {
    return { selected: selected.filter((existing) => existing !== id), rejected: false }
  }
  if (selected.length >= MAX_COMPARE) {
    return { selected, rejected: true }
  }
  return { selected: [...selected, id], rejected: false }
}

/**
 * Open Risk = Claimed Criterion items + missing must-have Criterion items.
 * A Claimed item is any Criterion whose effective evidence level is `Claimed`;
 * a missing must-have is a `must_have` Criterion whose effective evidence level
 * is `Not found`. Computed from the per-criterion results so a high total score
 * can never hide an unresolved risk.
 */
export function countOpenRisk(assessment: { criterionResults: CriterionResultLike[] } | null | undefined): number {
  const results = assessment?.criterionResults ?? []
  let claimed = 0
  let missingMustHave = 0
  for (const result of results) {
    if (result.effectiveEvidenceLevel === 'Claimed') claimed += 1
    else if (result.requirementType === 'must_have' && result.effectiveEvidenceLevel === 'Not found') missingMustHave += 1
  }
  return claimed + missingMustHave
}

export type ScreeningCallStatus = 'not_started' | 'in_progress' | 'completed'

/**
 * Resolve a candidate's Screening Call status. Ticket 07 introduces real
 * Screening Call records; until then every candidate defaults to `not_started`.
 * An optional status map is accepted so Ticket 07 can pass real data through
 * without changing this signature.
 */
export function resolveScreeningCallStatus(
  candidateId: string,
  screeningCalls?: Record<string, ScreeningCallStatus> | null,
): ScreeningCallStatus {
  return screeningCalls?.[candidateId] ?? 'not_started'
}

/** Parse a comma-separated `candidates` query value into a de-duplicated id list. */
export function parseCandidateIds(raw: string | null | undefined): string[] {
  if (!raw) return []
  const seen = new Set<string>()
  const ids: string[] = []
  for (const part of raw.split(',')) {
    const id = part.trim()
    if (id.length > 0 && !seen.has(id)) {
      seen.add(id)
      ids.push(id)
    }
  }
  return ids
}

export interface ComparisonCriterion {
  id: string
  name: string
  requirementType: 'must_have' | 'nice_to_have'
  weight: number
  expectedLevel: string
}

export interface ComparisonCell {
  criterionId: string
  evidenceLevel: EvidenceLevel
  verbatimQuote: string | null
  rationale: string
}

export interface ComparisonCandidate {
  id: string
  /** Global rank among all evaluated candidates (1 = best overall match). */
  rank: number
  /** Anonymized column letter (A, B, …) — never a personal identifier. The
   *  view localizes this into a full label (e.g. "Candidate A" / "مرشح A"). */
  label: string
  fileName: string
  overallMatch: number
  missingMustHaves: string[]
  openRiskCount: number
  screeningCallStatus: ScreeningCallStatus
  /** Per-criterion cells keyed by criterionId. */
  cells: Record<string, ComparisonCell>
}

const COLUMN_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']

/** Anonymized column letter for a 0-based column index (A, B, C, …). */
export function columnLetter(index: number): string {
  return COLUMN_LETTERS[index] ?? String(index + 1)
}