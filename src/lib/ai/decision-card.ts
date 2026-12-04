import { z } from 'zod'
import { generateStructured } from './provider'
import { languageName } from './tasks'
import { deterministicDecisionCardSummary, type DecisionCardFacts } from '@/lib/decision-card'

const decisionCardSummarySchema = z.object({
  summary: z
    .string()
    .describe(
      'A concise, professional 1-2 sentence Decision Card summary for the technical hiring manager in the requested output language, citing the match score, verified skills, Open Risk items, and recommendation.',
    ),
})

const SYSTEM_PROMPT = [
  'You are Baseerah (بَصيرة), an AI technical hiring assistant writing standardized Decision Cards for technical hiring managers based on blind CV evaluation, Screening Call outcomes, and HR notes.',
  'Be objective, fair, concise, and grounded strictly in the provided facts. Never invent skills or risks, and never claim a candidate lied or used AI.',
  'Use clear, professional language appropriate for a technical manager reviewing a shortlist.',
].join(' ')

function formatFallback(uiLanguage: string, facts: DecisionCardFacts, hrNotes?: string | null): string {
  return deterministicDecisionCardSummary(uiLanguage, facts, hrNotes)
}

/**
 * Generate a concise Decision Card summary in the job's UI language via the
 * live AI provider, with a deterministic fallback if generation fails.
 */
export async function synthesizeDecisionCardSummary(params: {
  jobTitle: string
  uiLanguage: string
  facts: DecisionCardFacts
  hrNotes?: string | null
}): Promise<string> {
  const { jobTitle, uiLanguage, facts, hrNotes } = params
  const fallback = formatFallback(uiLanguage, facts, hrNotes)

  try {
    const system = `${SYSTEM_PROMPT} Write all human-readable output in ${languageName(uiLanguage)}.`
    const prompt = [
      `Role title: ${jobTitle}`,
      `Effective Overall Match: ${facts.effectiveOverallMatch}% (Original AI Match: ${facts.aiOverallMatch}%)`,
      `Screening Call status: ${facts.screeningCallStatus}`,
      `Recommendation: ${facts.defaultRecommendation}`,
      facts.verifiedSkills.length > 0
        ? `Verified skills:\n${facts.verifiedSkills.map((s) => `- ${s}`).join('\n')}`
        : 'Verified skills: None',
      facts.openRisks.length > 0
        ? `Open Risk items:\n${facts.openRisks.map((r) => `- ${r}`).join('\n')}`
        : 'Open Risk items: None',
      hrNotes && hrNotes.trim() ? `HR Notes:\n${hrNotes.trim()}` : '',
      'Write the 1-2 sentence Decision Card summary in the requested output language.',
    ]
      .filter(Boolean)
      .join('\n\n')

    const result = await generateStructured({
      schema: decisionCardSummarySchema,
      system,
      prompt,
      temperature: 0,
    })

    return result.summary.trim() || fallback
  } catch {
    return fallback
  }
}