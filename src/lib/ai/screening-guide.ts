import { z } from 'zod'
import { generateStructured } from './provider'
import { languageName } from './tasks'
import type { CriterionResult, ScreeningQuestion } from '@/db/schema'

/** Minimal assessment shape the guide generator needs (structurally compatible
 *  with the persisted candidate assessment). */
export interface ScreeningGuideAssessment {
  claimedItems: string[]
  criterionResults: Array<
    Pick<CriterionResult, 'criterionName' | 'aiEvidenceLevel' | 'effectiveEvidenceLevel'>
  >
}

export interface ScreeningGuideInput {
  jobTitle: string
  jdText: string | null
  uiLanguage: string
  assessment: ScreeningGuideAssessment
}

const questionFields = {
  question: z
    .string()
    .describe('A plain-language question a non-technical recruiter can read aloud, in the output language.'),
  expectedAnswer: z
    .string()
    .describe(
      'A plain-language description of what a strong, honest answer sounds like, in the output language.',
    ),
  redFlag: z
    .string()
    .describe(
      'A plain-language warning sign that the answer is weak, evasive, or unsupported, in the output language.',
    ),
}

const generalQuestionSchema = z.object({ ...questionFields })

const verificationQuestionSchema = z.object({
  claimedItem: z
    .string()
    .describe('The exact Claimed item this question verifies, copied verbatim from the provided list.'),
  ...questionFields,
})

const screeningGuideSchema = z.object({
  generalQuestions: z
    .array(generalQuestionSchema)
    .min(2)
    .max(3)
    .describe('Two to three general role-fit questions, in the output language.'),
  verificationQuestions: z
    .array(verificationQuestionSchema)
    .min(1)
    .describe('One Verification Question per provided Claimed item, each naming the item it verifies.'),
})

export type ScreeningGuideResult = z.infer<typeof screeningGuideSchema>

const singleQuestionSchema = z.object({ ...questionFields })
export type RegeneratedQuestionResult = z.infer<typeof singleQuestionSchema>

function newQuestionId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `q_${Date.now()}_${Math.random().toString(16).slice(2)}`
}

/** Collect the distinct Claimed items to verify from both the flat claimedItems
 *  list and any Claimed per-criterion results, preserving first-seen order. */
export function collectClaimedItems(assessment: ScreeningGuideAssessment): string[] {
  const seen = new Set<string>()
  const items: string[] = []
  const push = (item: string) => {
    const trimmed = item.trim()
    if (trimmed.length === 0 || seen.has(trimmed)) return
    seen.add(trimmed)
    items.push(trimmed)
  }
  for (const item of assessment.claimedItems ?? []) push(item)
  for (const result of assessment.criterionResults ?? []) {
    if (result.effectiveEvidenceLevel === 'Claimed') push(result.criterionName)
  }
  return items
}

const SYSTEM_PROMPT = [
  'You are Baseerah (بَصيرة), an expert technical hiring assistant that writes Screening Call guides for non-technical HR recruiters.',
  'Produce two kinds of questions: general role-fit questions, and Verification Questions that each test one specific Claimed item from the CV.',
  'A Claimed item is a skill that appears in the CV without supporting project evidence, so it must be verified on the call.',
  'Every question, expected answer, and red flag must be plain language a non-technical recruiter can read aloud and understand.',
  'Never invent technical jargon the recruiter cannot judge; describe what a strong honest answer sounds like and what a weak or evasive answer sounds like.',
  'Never claim a candidate lied or used AI.',
].join(' ')

/**
 * Generate a tailored Screening Call guide (general + Verification Questions)
 * in the job's UI language via the live configured provider.
 */
export async function generateScreeningGuide(input: ScreeningGuideInput): Promise<ScreeningQuestion[]> {
  const claimedItems = collectClaimedItems(input.assessment)
  const system = `${SYSTEM_PROMPT} Write all human-readable output in ${languageName(input.uiLanguage)}.`

  const prompt = [
    `Role title: ${input.jobTitle}`,
    input.jdText ? `Job description:\n${input.jdText}` : '',
    claimedItems.length > 0
      ? `Claimed items to verify (create exactly one Verification Question per item, copying the item name verbatim):\n${claimedItems
          .map((item) => `- ${item}`)
          .join('\n')}`
      : 'No explicit Claimed items were provided. Create one Verification Question for the most important claimed skill implied by the role.',
    'Return the structured guide: 2-3 general questions and the Verification Questions.',
  ]
    .filter(Boolean)
    .join('\n\n')

  const result = await generateStructured({
    schema: screeningGuideSchema,
    system,
    prompt,
    temperature: 0,
  })

  const general: ScreeningQuestion[] = result.generalQuestions.map((item) => ({
    id: newQuestionId(),
    kind: 'general',
    claimedItem: null,
    question: item.question,
    expectedAnswer: item.expectedAnswer,
    redFlag: item.redFlag,
    rating: null,
    note: '',
  }))

  const verification: ScreeningQuestion[] = result.verificationQuestions.map((item) => ({
    id: newQuestionId(),
    kind: 'verification',
    claimedItem: item.claimedItem,
    question: item.question,
    expectedAnswer: item.expectedAnswer,
    redFlag: item.redFlag,
    rating: null,
    note: '',
  }))

  return [...general, ...verification]
}

/**
 * Regenerate a single Screening Call question (plain-language question,
 * expected answer, and red flag) in the job's UI language via the live provider.
 */
export async function regenerateScreeningQuestion(params: {
  jobTitle: string
  uiLanguage: string
  question: ScreeningQuestion
}): Promise<RegeneratedQuestionResult> {
  const { jobTitle, uiLanguage, question } = params
  const system = `${SYSTEM_PROMPT} Write all human-readable output in ${languageName(uiLanguage)}.`

  const prompt = [
    `Role title: ${jobTitle}`,
    question.kind === 'verification'
      ? `This is a Verification Question that must test the Claimed item: ${question.claimedItem ?? '(unspecified)'}.`
      : 'This is a general role-fit question.',
    `Current question (to be improved, not repeated verbatim): ${question.question}`,
    'Produce a fresh, improved question with a plain-language expected answer and red flag.',
  ].join('\n\n')

  return generateStructured({
    schema: singleQuestionSchema,
    system,
    prompt,
    temperature: 0,
  })
}