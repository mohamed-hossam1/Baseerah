import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  MIN_COMPARE,
  MAX_COMPARE,
  validateSelection,
  canCompare,
  toggleSelection,
  countOpenRisk,
  resolveScreeningCallStatus,
  parseCandidateIds,
  columnLetter,
  type CriterionResultLike,
  type EvidenceLevel,
} from '../../src/lib/comparison'

function criterion(
  id: string,
  requirementType: 'must_have' | 'nice_to_have',
  effectiveEvidenceLevel: EvidenceLevel,
): CriterionResultLike {
  return {
    criterionId: id,
    criterionName: id,
    requirementType,
    weight: 1,
    effectiveEvidenceLevel,
  }
}

test('selection enforces min 2 / max 4', () => {
  assert.equal(MIN_COMPARE, 2)
  assert.equal(MAX_COMPARE, 4)

  assert.equal(validateSelection(0), 'too_few')
  assert.equal(validateSelection(1), 'too_few')
  assert.equal(validateSelection(2), 'valid')
  assert.equal(validateSelection(3), 'valid')
  assert.equal(validateSelection(4), 'valid')
  assert.equal(validateSelection(5), 'too_many')

  assert.equal(canCompare(1), false)
  assert.equal(canCompare(2), true)
  assert.equal(canCompare(4), true)
  assert.equal(canCompare(5), false)
})

test('toggleSelection adds within range, refuses beyond max, and removes', () => {
  let state = toggleSelection([], 'a')
  assert.deepEqual(state, { selected: ['a'], rejected: false })

  state = toggleSelection(state.selected, 'b')
  assert.deepEqual(state, { selected: ['a', 'b'], rejected: false })

  state = toggleSelection(state.selected, 'c')
  state = toggleSelection(state.selected, 'd')
  assert.deepEqual(state, { selected: ['a', 'b', 'c', 'd'], rejected: false })

  // A fifth add is refused and leaves the selection untouched.
  const refused = toggleSelection(state.selected, 'e')
  assert.deepEqual(refused, { selected: ['a', 'b', 'c', 'd'], rejected: true })

  // Removing always succeeds, even at the boundary.
  const removed = toggleSelection(state.selected, 'b')
  assert.deepEqual(removed, { selected: ['a', 'c', 'd'], rejected: false })

  // Re-adding a previously removed id is allowed again.
  const reAdded = toggleSelection(removed.selected, 'b')
  assert.deepEqual(reAdded, { selected: ['a', 'c', 'd', 'b'], rejected: false })
})

test('countOpenRisk = Claimed criterion items + missing must-have criterion items', () => {
  const results: CriterionResultLike[] = [
    criterion('node', 'must_have', 'Demonstrated'),
    criterion('postgres', 'must_have', 'Claimed'), // Claimed → +1
    criterion('docker', 'nice_to_have', 'Claimed'), // Claimed → +1
    criterion('kubernetes', 'nice_to_have', 'Not found'), // nice-to-have missing → +0
    criterion('go', 'must_have', 'Not found'), // missing must-have → +1
    criterion('distributed', 'nice_to_have', 'Demonstrated'),
  ]

  // 2 Claimed (postgres, docker) + 1 missing must-have (go) = 3
  assert.equal(countOpenRisk({ criterionResults: results }), 3)
})

test('countOpenRisk handles empty and null assessments', () => {
  assert.equal(countOpenRisk(null), 0)
  assert.equal(countOpenRisk(undefined), 0)
  assert.equal(countOpenRisk({ criterionResults: [] }), 0)
})

test('countOpenRisk never counts a missing nice-to-have as risk', () => {
  const results: CriterionResultLike[] = [criterion('go', 'nice_to_have', 'Not found')]
  assert.equal(countOpenRisk({ criterionResults: results }), 0)
})

test('screening call status defaults to not_started until Ticket 07', () => {
  assert.equal(resolveScreeningCallStatus('candidate-1'), 'not_started')
  assert.equal(resolveScreeningCallStatus('candidate-1', null), 'not_started')
  assert.equal(resolveScreeningCallStatus('candidate-1', {}), 'not_started')
  // Forward-compatible: a real status map is honoured when provided.
  assert.equal(
    resolveScreeningCallStatus('candidate-1', { 'candidate-1': 'completed' }),
    'completed',
  )
})

test('parseCandidateIds splits, trims, and de-duplicates', () => {
  assert.deepEqual(parseCandidateIds(null), [])
  assert.deepEqual(parseCandidateIds(''), [])
  assert.deepEqual(parseCandidateIds('a,b,c'), ['a', 'b', 'c'])
  assert.deepEqual(parseCandidateIds(' a , b ,a,  c '), ['a', 'b', 'c'])
})

test('columnLetter produces anonymized letters', () => {
  assert.equal(columnLetter(0), 'A')
  assert.equal(columnLetter(3), 'D')
})