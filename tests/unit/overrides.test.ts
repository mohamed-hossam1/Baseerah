import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  applyCriterionEvidenceOverride,
  applyOverallMatchOverride,
  findCriterionResult,
  validateOverrideReason,
  type OverrideAssessmentState,
} from '../../src/lib/overrides'
import type { CriterionResult } from '../../src/db/schema'

function criterion(
  id: string,
  name: string,
  requirementType: 'must_have' | 'nice_to_have',
  ai: CriterionResult['aiEvidenceLevel'],
  effective: CriterionResult['aiEvidenceLevel'] = ai,
): CriterionResult {
  return {
    criterionId: id,
    criterionName: name,
    requirementType,
    weight: 5,
    aiEvidenceLevel: ai,
    effectiveEvidenceLevel: effective,
    verbatimQuote: null,
    rationale: '',
  }
}

function baseState(): OverrideAssessmentState {
  const criterionResults: CriterionResult[] = [
    criterion('c1', 'Kubernetes', 'must_have', 'Not found'),
    criterion('c2', 'Go', 'must_have', 'Claimed'),
    criterion('c3', 'Node.js', 'nice_to_have', 'Demonstrated'),
  ]
  return {
    aiOverallMatch: 42,
    effectiveOverallMatch: 42,
    criterionResults,
    // Kubernetes is a missing must-have; Go is Claimed (not missing).
    missingMustHaves: ['Kubernetes'],
  }
}

test('validateOverrideReason requires a non-empty trimmed string', () => {
  assert.equal(validateOverrideReason('   '), null)
  assert.equal(validateOverrideReason(''), null)
  assert.equal(validateOverrideReason(undefined), null)
  assert.equal(validateOverrideReason(null), null)
  assert.equal(validateOverrideReason(123), null)
  assert.equal(validateOverrideReason('  looks strong on the call  '), 'looks strong on the call')
})

test('applyOverallMatchOverride updates effective match and preserves the AI original', () => {
  const state = baseState()
  const next = applyOverallMatchOverride(state, 98)

  assert.equal(next.aiOverallMatch, 42, 'aiOverallMatch must never change')
  assert.equal(next.effectiveOverallMatch, 98)
  // Original state object is not mutated.
  assert.equal(state.effectiveOverallMatch, 42)
  // Criterion results and missing must-haves are untouched by an overall override.
  assert.deepEqual(next.criterionResults, state.criterionResults)
  assert.deepEqual(next.missingMustHaves, state.missingMustHaves)
})

test('applyOverallMatchOverride clamps out-of-range values', () => {
  const state = baseState()
  assert.equal(applyOverallMatchOverride(state, 150).effectiveOverallMatch, 100)
  assert.equal(applyOverallMatchOverride(state, -20).effectiveOverallMatch, 0)
  assert.equal(applyOverallMatchOverride(state, 55.6).effectiveOverallMatch, 56)
})

test('applyCriterionEvidenceOverride updates effective level, preserves AI level, recomputes missing must-haves', () => {
  const state = baseState()
  // Promote the missing must-have Kubernetes to Demonstrated.
  const next = applyCriterionEvidenceOverride(state, 'c1', 'Demonstrated')

  const kubernetes = next.criterionResults.find((r) => r.criterionId === 'c1')
  assert.equal(kubernetes?.aiEvidenceLevel, 'Not found', 'aiEvidenceLevel must never change')
  assert.equal(kubernetes?.effectiveEvidenceLevel, 'Demonstrated')
  // Original state is not mutated.
  assert.equal(state.criterionResults.find((r) => r.criterionId === 'c1')?.effectiveEvidenceLevel, 'Not found')
  // Kubernetes is no longer a missing must-have.
  assert.deepEqual(next.missingMustHaves, [])
})

test('applyCriterionEvidenceOverride can introduce a new missing must-have', () => {
  const state = baseState()
  // Downgrade the demonstrated nice-to-have is not a must-have, so use a must-have.
  // Go is a must-have currently Claimed; set it to Not found -> becomes missing.
  const next = applyCriterionEvidenceOverride(state, 'c2', 'Not found')

  const go = next.criterionResults.find((r) => r.criterionId === 'c2')
  assert.equal(go?.aiEvidenceLevel, 'Claimed', 'aiEvidenceLevel preserved')
  assert.equal(go?.effectiveEvidenceLevel, 'Not found')
  assert.deepEqual(next.missingMustHaves, ['Kubernetes', 'Go'])
})

test('findCriterionResult locates a criterion by id', () => {
  const state = baseState()
  assert.equal(findCriterionResult(state, 'c2')?.criterionName, 'Go')
  assert.equal(findCriterionResult(state, 'missing'), null)
})