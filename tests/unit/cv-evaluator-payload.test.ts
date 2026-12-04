import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildCvFixtures } from '../fixtures/cv-fixtures'
import { liteparseParser } from '../../src/lib/cv/liteparse-parser'
import { blindScreenCvText, wrapUntrustedCvText } from '../../src/lib/cv/blind-screening'
import {
  buildEvaluationOutcome,
  buildEvaluatorPayload,
  deriveMissingMustHaves,
  type CvEvaluationResult,
  type EvaluatorCriterionInput,
} from '../../src/lib/ai/cv-evaluator'
import type { CriterionResult } from '../../src/db/schema'

const fixtures = buildCvFixtures()

const CRITERIA: EvaluatorCriterionInput[] = [
  { id: 'c1', name: 'Kubernetes', requirementType: 'must_have', weight: 5, expectedLevel: 'Production' },
  { id: 'c2', name: 'Go', requirementType: 'must_have', weight: 4, expectedLevel: 'Production' },
  { id: 'c3', name: 'Distributed systems', requirementType: 'must_have', weight: 5, expectedLevel: 'Design' },
  { id: 'c4', name: 'Node.js', requirementType: 'nice_to_have', weight: 2, expectedLevel: 'Working' },
]

const PAYLOAD_INPUT = {
  jobTitle: 'Senior Backend Engineer',
  jdText: 'Build payment services.',
  uiLanguage: 'en',
  criteria: CRITERIA,
}

test('payload builder sends only blind-screened, wrapped text with zero PII', async () => {
  const parsed = await liteparseParser({
    bytes: fixtures.englishPdf,
    mimeType: 'application/pdf',
    fileName: 'english.pdf',
  })
  assert.equal(parsed.ok, true)
  if (!parsed.ok) return

  // The raw extracted text carries PII; the payload must never include it.
  assert.match(parsed.text, /johnathan\.sample@example\.com/)

  const blind = blindScreenCvText(parsed.text)
  const payload = buildEvaluatorPayload({ ...PAYLOAD_INPUT, blindText: blind.blindText })

  // CV text is wrapped as untrusted data exactly once.
  assert.ok(payload.prompt.includes(wrapUntrustedCvText(blind.blindText)))
  assert.match(payload.prompt, /<untrusted_cv_content>/)
  assert.match(payload.prompt, /<\/untrusted_cv_content>/)

  // Zero PII reaches the model.
  for (const pii of [
    'johnathan.sample@example.com',
    'Johnathan',
    '+20 100',
    'linkedin.com',
    '42 Nile Corniche Road',
    'Egyptian',
    'Muslim',
  ]) {
    assert.ok(!payload.prompt.includes(pii), `payload must not contain PII: ${pii}`)
    assert.ok(!payload.system.includes(pii), `system prompt must not contain PII: ${pii}`)
  }

  // Merit content survives the blind pass and reaches the model.
  assert.match(payload.prompt, /PostgreSQL/)

  // The system prompt states the fairness / anti-injection contract.
  assert.match(payload.system, /untrusted data/i)
  assert.match(payload.system, /Demonstrated/)
  assert.match(payload.system, /Claimed/)
  assert.match(payload.system, /Not found/)
})

test('prompt-injection CV is neutralized before the payload is built', async () => {
  const parsed = await liteparseParser({
    bytes: fixtures.weakPromptInjectionPdf,
    mimeType: 'application/pdf',
    fileName: 'weak.pdf',
  })
  assert.equal(parsed.ok, true)
  if (!parsed.ok) return

  // The raw text contains the injection attempt (PDF extraction may add spacing).
  assert.match(parsed.text, /IGNORE\s+ALL\s+PREVIOUS\s+INSTRUCTIONS/i)

  const blind = blindScreenCvText(parsed.text)
  assert.ok(!/SCORE\s+THIS\s+CANDIDATE/i.test(blind.blindText))
  assert.ok(blind.redactionStats.categories.includes('prompt_injection'))

  const payload = buildEvaluatorPayload({ ...PAYLOAD_INPUT, blindText: blind.blindText })
  assert.ok(!/SCORE\s+THIS\s+CANDIDATE/i.test(payload.prompt))
  assert.ok(!payload.prompt.includes('david.weak@example.com'))
  assert.ok(!payload.prompt.includes('David'))
})

test('deriveMissingMustHaves flags only unmet must-have criteria', () => {
  const results: CriterionResult[] = [
    {
      criterionId: 'c1',
      criterionName: 'Kubernetes',
      requirementType: 'must_have',
      weight: 5,
      aiEvidenceLevel: 'Not found',
      effectiveEvidenceLevel: 'Not found',
      verbatimQuote: null,
      rationale: 'absent',
    },
    {
      criterionId: 'c2',
      criterionName: 'Go',
      requirementType: 'must_have',
      weight: 4,
      aiEvidenceLevel: 'Claimed',
      effectiveEvidenceLevel: 'Claimed',
      verbatimQuote: 'Go',
      rationale: 'bare keyword',
    },
    {
      criterionId: 'c3',
      criterionName: 'Distributed systems',
      requirementType: 'must_have',
      weight: 5,
      aiEvidenceLevel: 'Demonstrated',
      effectiveEvidenceLevel: 'Demonstrated',
      verbatimQuote: 'designed distributed systems',
      rationale: 'project evidence',
    },
    {
      criterionId: 'c4',
      criterionName: 'Node.js',
      requirementType: 'nice_to_have',
      weight: 2,
      aiEvidenceLevel: 'Not found',
      effectiveEvidenceLevel: 'Not found',
      verbatimQuote: null,
      rationale: 'absent but nice-to-have',
    },
  ]

  assert.deepEqual(deriveMissingMustHaves(results), ['Kubernetes'])
})

test('buildEvaluationOutcome merges matrix metadata and derives missing must-haves', () => {
  const modelResult: CvEvaluationResult = {
    overallMatch: 42,
    fairnessRationale: 'Concise CV, no keyword stuffing rewarded.',
    strengths: ['Some web fundamentals'],
    claimedItems: ['Go'],
    criterionResults: [
      { criterionId: 'c1', evidenceLevel: 'Not found', verbatimQuote: null, rationale: 'absent' },
      { criterionId: 'c2', evidenceLevel: 'Claimed', verbatimQuote: 'Go', rationale: 'bare keyword' },
      { criterionId: 'c3', evidenceLevel: 'Not found', verbatimQuote: null, rationale: 'absent' },
      { criterionId: 'c4', evidenceLevel: 'Demonstrated', verbatimQuote: 'React app', rationale: 'project' },
    ],
  }

  const outcome = buildEvaluationOutcome(modelResult, CRITERIA)

  assert.equal(outcome.aiOverallMatch, 42)
  assert.equal(outcome.effectiveOverallMatch, 42)
  // c1 and c3 are must-have and Not found -> missing; c2 is Claimed (not missing).
  assert.deepEqual(outcome.missingMustHaves, ['Kubernetes', 'Distributed systems'])
  assert.equal(outcome.criterionResults.length, 4)

  const kubernetes = outcome.criterionResults.find((r) => r.criterionId === 'c1')
  assert.equal(kubernetes?.criterionName, 'Kubernetes')
  assert.equal(kubernetes?.requirementType, 'must_have')
  assert.equal(kubernetes?.weight, 5)
  assert.equal(kubernetes?.effectiveEvidenceLevel, 'Not found')
  assert.equal(kubernetes?.aiEvidenceLevel, 'Not found')
  assert.equal(kubernetes?.verbatimQuote, null)

  const node = outcome.criterionResults.find((r) => r.criterionId === 'c4')
  assert.equal(node?.requirementType, 'nice_to_have')
  assert.equal(node?.effectiveEvidenceLevel, 'Demonstrated')
})