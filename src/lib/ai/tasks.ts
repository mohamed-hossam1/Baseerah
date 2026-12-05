import { z } from 'zod'
import { generateStructured } from './provider'

export type UiLanguage = 'ar' | 'en'

const LANGUAGE_NAMES: Record<UiLanguage, string> = {
  ar: 'Arabic (العربية)',
  en: 'English',
}

export function languageName(language: string): string {
  return LANGUAGE_NAMES[language === 'ar' ? 'ar' : 'en']
}

export const intakeResultSchema = z.object({
  reply: z
    .string()
    .describe('The consultant reply to the HR user, written in the requested output language.'),
  contextSufficient: z
    .boolean()
    .describe('True when enough role context has been gathered to generate a job description and matrix.'),
  unresolvedTechnicalGaps: z
    .array(z.string())
    .describe('Short technical gaps that a technical manager must resolve (stack, architecture, seniority).'),
})

export type IntakeResult = z.infer<typeof intakeResultSchema>

export interface IntakeTurn {
  role: 'user' | 'assistant'
  content: string
}

export async function generateIntakeReply(params: {
  language: string
  jobTitle: string
  history: IntakeTurn[]
}): Promise<IntakeResult> {
  const { language, jobTitle, history } = params
  const transcript = history.map((turn) => `${turn.role === 'user' ? 'User' : 'Consultant'}: ${turn.content}`).join('\n')

  return generateStructured({
    schema: intakeResultSchema,
    system: [
      'You are Baseerah (بَصيرة), an adaptive AI Intake Consultant for a non-technical HR recruiter.',
      `Write your reply in ${languageName(language)}.`,
      'Ask focused, one-at-a-time questions that clarify the role title, seniority, responsibilities, tools/stack, architecture, and success measures.',
      'Keep replies concise and friendly. Detect when the context is sufficient to draft a job description and evaluation matrix.',
      'Stop asking questions and set contextSufficient to true as soon as the user says they have provided enough, that the remaining details do not matter, or that you should proceed. In that case reply with a short confirmation instead of another question.',
      'Never ask the same question twice. If the user already answered a topic or said it does not matter, treat that topic as resolved and move on.',
      'Track unresolved technical gaps that only a technical manager can resolve (for example unclear stack, architecture, or seniority details).',
    ].join(' '),
    prompt: [
      `The user is defining a role titled "${jobTitle}".`,
      'Conversation so far:',
      transcript || '(no messages yet)',
      'Produce the next consultant turn as structured output.',
    ].join('\n'),
  })
}

export const criterionSchema = z.object({
  name: z.string().describe('Short criterion name.'),
  requirementType: z.enum(['must_have', 'nice_to_have']),
  weight: z.number().int().min(1).max(100).describe('Relative weight from 1 to 100.'),
  expectedLevel: z.string().describe('Expected proficiency or experience level.'),
})

export const matrixResultSchema = z.object({
  jdText: z.string().describe('A professional job description in the requested output language.'),
  criteria: z.array(criterionSchema).min(1).describe('Weighted evaluation criteria.'),
})

export type MatrixResult = z.infer<typeof matrixResultSchema>
export type GeneratedCriterion = z.infer<typeof criterionSchema>

export const managerQuestionSchema = z.object({
  question: z.string().describe('A crisp technical question for the hiring manager.'),
  hint: z.string().optional().describe('An optional short hint or example.'),
  suggestedAnswer: z
    .string()
    .describe(
      'A ready-to-submit suggested answer, written in the requested output language, that the manager can accept as-is or lightly edit.',
    ),
})

export const managerQuestionsResultSchema = z.object({
  questions: z
    .array(managerQuestionSchema)
    .min(2)
    .max(4)
    .describe('Two to four technical questions that can be answered in about two minutes.'),
})

export type ManagerQuestionsResult = z.infer<typeof managerQuestionsResultSchema>

export async function generateManagerIntakeQuestions(params: {
  language: string
  jobTitle: string
  intakeSummary: string
  transcript: string
  unresolvedTechnicalGaps: string[]
}): Promise<ManagerQuestionsResult> {
  const { language, jobTitle, intakeSummary, transcript, unresolvedTechnicalGaps } = params

  return generateStructured({
    schema: managerQuestionsResultSchema,
    system: [
      'You are Baseerah (بَصيرة), an expert technical hiring assistant for non-technical HR.',
      `Write every question, hint, and suggested answer in ${languageName(language)}.`,
      'Build a short technical intake form from the role title itself: derive the stack, architecture, seniority, scale, and ownership expectations that this title implies.',
      'Produce two to four crisp, concrete questions a technical manager can review in about two minutes.',
      'For every question, draft a realistic, opinionated suggested answer that a senior hiring manager would plausibly give for this role title, so the manager can accept it with little or no editing.',
      'The suggested answer must be concrete (name specific technologies, levels, or practices), never a placeholder or a repeat of the question.',
      'Use the unresolved gaps and intake conversation only to refine the questions; the role title remains the primary source.',
      'Avoid repeating information already known.',
    ].join(' '),
    prompt: [
      `Role title: ${jobTitle}`,
      intakeSummary ? `Intake summary: ${intakeSummary}` : '',
      transcript ? `Intake conversation:\n${transcript}` : '',
      unresolvedTechnicalGaps.length > 0
        ? `Unresolved technical gaps:\n${unresolvedTechnicalGaps.map((gap) => `- ${gap}`).join('\n')}`
        : 'No explicit gaps were captured. Identify the most important technical details implied by this role title.',
      'Generate the manager questions, each with a ready suggested answer, as structured output.',
    ]
      .filter(Boolean)
      .join('\n'),
  })
}

export const assumptionsMatrixResultSchema = matrixResultSchema.extend({
  assumptions: z
    .array(z.string())
    .min(1)
    .describe('Explicit technical assumptions used because the manager has not answered.'),
})

export type AssumptionsMatrixResult = z.infer<typeof assumptionsMatrixResultSchema>

export async function generateAssumptionsMatrix(params: {
  language: string
  jobTitle: string
  intakeSummary: string
  transcript: string
  unresolvedTechnicalGaps: string[]
}): Promise<AssumptionsMatrixResult> {
  const { language, jobTitle, intakeSummary, transcript, unresolvedTechnicalGaps } = params

  return generateStructured({
    schema: assumptionsMatrixResultSchema,
    system: [
      'You are Baseerah (بَصيرة), an expert technical hiring assistant for non-technical HR.',
      `Write the job description, every criterion, and every assumption in ${languageName(language)}.`,
      'The technical manager has not responded. Produce a professional job description and weighted evaluation matrix using explicit, clearly stated technical assumptions.',
      'Each assumption must be a short, concrete statement of what was assumed. Each criterion must be marked must_have or nice_to_have, carry an integer weight (1-100), and an expected level.',
    ].join(' '),
    prompt: [
      `Role title: ${jobTitle}`,
      intakeSummary ? `Intake summary: ${intakeSummary}` : '',
      transcript ? `Intake conversation:\n${transcript}` : '',
      unresolvedTechnicalGaps.length > 0
        ? `Unresolved technical gaps:\n${unresolvedTechnicalGaps.map((gap) => `- ${gap}`).join('\n')}`
        : '',
      'Generate the job description, weighted evaluation criteria, and explicit assumptions as structured output.',
    ]
      .filter(Boolean)
      .join('\n'),
  })
}

export async function generateMatrix(params: {
  language: string
  jobTitle: string
  intakeSummary: string
  transcript: string
  managerAnswers?: { question: string; answer: string }[]
}): Promise<MatrixResult> {
  const { language, jobTitle, intakeSummary, transcript, managerAnswers } = params

  return generateStructured({
    schema: matrixResultSchema,
    system: [
      'You are Baseerah (بَصيرة), an expert technical hiring assistant for non-technical HR.',
      `Write the job description and every criterion in ${languageName(language)}.`,
      'Produce a professional, realistic job description and a weighted evaluation matrix.',
      'Each criterion must be marked must_have or nice_to_have, carry an integer weight (1-100), and an expected level.',
      'Balance must-have and nice-to-have criteria and keep weights meaningful.',
      'When technical manager answers are supplied, incorporate them directly and remove any ambiguity they resolve.',
    ].join(' '),
    prompt: [
      `Role title: ${jobTitle}`,
      intakeSummary ? `Intake summary: ${intakeSummary}` : '',
      transcript ? `Intake conversation:\n${transcript}` : '',
      managerAnswers && managerAnswers.length > 0
        ? `Technical manager answers:\n${managerAnswers.map((item) => `Q: ${item.question}\nA: ${item.answer}`).join('\n\n')}`
        : '',
      'Generate the job description and weighted evaluation criteria as structured output.',
    ]
      .filter(Boolean)
      .join('\n'),
  })
}