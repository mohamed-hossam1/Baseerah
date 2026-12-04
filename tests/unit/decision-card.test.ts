import { test } from 'node:test'
import assert from 'node:assert/strict'
import { deriveDecisionCardFacts, deterministicDecisionCardSummary } from '../../src/lib/decision-card'
import type { CriterionResult, ScreeningQuestion } from '../../src/db/schema'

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

function verificationQuestion(
  id: string,
  claimedItem: string,
  rating: ScreeningQuestion['rating'],
): ScreeningQuestion {
  return {
    id,
    kind: 'verification',
    claimedItem,
    question: `How have you used ${claimedItem}?`,
    expectedAnswer: 'Concrete production example',
    redFlag: 'Vague answer',
    rating,
    note: '',
  }
}

test('deriveDecisionCardFacts promotes Demonstrated criteria and Strong-rated Claimed items to verifiedSkills', () => {
  const facts = deriveDecisionCardFacts({
    assessment: {
      effectiveOverallMatch: 85,
      aiOverallMatch: 85,
      claimedItems: ['Kafka', 'AWS'],
      missingMustHaves: [],
      criterionResults: [
        criterion('c1', 'Node.js', 'must_have', 'Demonstrated'),
        criterion('c2', 'PostgreSQL', 'must_have', 'Demonstrated'),
        criterion('c3', 'Kafka', 'nice_to_have', 'Claimed'),
        criterion('c4', 'AWS', 'nice_to_have', 'Claimed'),
      ],
    },
    screeningCall: {
      status: 'completed',
      questions: [verificationQuestion('q1', 'Kafka', 'strong'), verificationQuestion('q2', 'AWS', 'acceptable')],
    },
  })

  assert.deepEqual(facts.verifiedSkills, ['Node.js', 'PostgreSQL', 'Kafka', 'AWS'])
  assert.deepEqual(facts.openRisks, [])
  assert.equal(facts.defaultRecommendation, 'nominate')
  assert.equal(facts.screeningCallStatus, 'completed')
})

test('deriveDecisionCardFacts keeps missingMustHaves and unverified or Weak-rated Claimed items in openRisks', () => {
  const facts = deriveDecisionCardFacts({
    assessment: {
      effectiveOverallMatch: 58,
      aiOverallMatch: 65,
      claimedItems: ['Go', 'Kubernetes'],
      missingMustHaves: ['Terraform'],
      criterionResults: [
        criterion('c1', 'Node.js', 'must_have', 'Demonstrated'),
        criterion('c2', 'Terraform', 'must_have', 'Not found'),
        criterion('c3', 'Go', 'nice_to_have', 'Claimed'),
        criterion('c4', 'Kubernetes', 'nice_to_have', 'Claimed'),
      ],
    },
    screeningCall: {
      status: 'in_progress',
      questions: [verificationQuestion('q1', 'Go', 'weak')],
    },
  })

  assert.deepEqual(facts.verifiedSkills, ['Node.js'])
  assert.deepEqual(facts.openRisks, ['Terraform', 'Go', 'Kubernetes'])
  assert.equal(facts.defaultRecommendation, 'hold')
})

test('deriveDecisionCardFacts returns do_not_advance when effectiveOverallMatch < 45 and no openRisks exist', () => {
  const facts = deriveDecisionCardFacts({
    assessment: {
      effectiveOverallMatch: 30,
      aiOverallMatch: 30,
      claimedItems: [],
      missingMustHaves: [],
      criterionResults: [criterion('c1', 'Node.js', 'must_have', 'Demonstrated')],
    },
    screeningCall: null,
  })

  assert.deepEqual(facts.verifiedSkills, ['Node.js'])
  assert.deepEqual(facts.openRisks, [])
  assert.equal(facts.defaultRecommendation, 'do_not_advance')
  assert.equal(facts.screeningCallStatus, 'not_started')
})

test('deriveDecisionCardFacts holds when missingMustHaves is non-empty even if effectiveOverallMatch >= 70', () => {
  const facts = deriveDecisionCardFacts({
    assessment: {
      effectiveOverallMatch: 82,
      aiOverallMatch: 82,
      claimedItems: [],
      missingMustHaves: ['Go'],
      criterionResults: [
        criterion('c1', 'Node.js', 'must_have', 'Demonstrated'),
        criterion('c2', 'Go', 'must_have', 'Not found'),
      ],
    },
    screeningCall: null,
  })

  assert.deepEqual(facts.verifiedSkills, ['Node.js'])
  assert.deepEqual(facts.openRisks, ['Go'])
  assert.equal(facts.defaultRecommendation, 'hold')
})

test('deterministicDecisionCardSummary produces non-empty summary in English and Arabic', () => {
  const facts = deriveDecisionCardFacts({
    assessment: {
      effectiveOverallMatch: 75,
      aiOverallMatch: 75,
      claimedItems: [],
      missingMustHaves: [],
      criterionResults: [criterion('c1', 'Node.js', 'must_have', 'Demonstrated')],
    },
    screeningCall: null,
  })

  const en = deterministicDecisionCardSummary('en', facts, 'Strong hire.')
  assert.ok(en.includes('Nominate'))
  assert.ok(en.includes('75%'))

  const ar = deterministicDecisionCardSummary('ar', facts, 'مرشح قوي.')
  assert.ok(ar.includes('الترشيح'))
  assert.ok(ar.includes('75%'))
})