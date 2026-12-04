import { createGroq } from '@ai-sdk/groq'
import { createOpenAICompatible } from '@ai-sdk/openai-compatible'
import { generateObject, type LanguageModel } from 'ai'
import type { z } from 'zod'
import { normalizeAiStrings } from './text'

export type AiProviderName = 'groq' | 'openai-compatible' | 'openai'

const DEFAULT_PROVIDER: AiProviderName = 'groq'
const DEFAULT_MODEL = 'openai/gpt-oss-120b'

function readEnv(name: string, fallback: string): string {
  const value = process.env[name]
  return value && value.trim() ? value.trim() : fallback
}

export interface AiProviderConfig {
  provider: AiProviderName
  model: string
}

/**
 * Resolve the active provider/model purely from the environment (ADR 0002).
 * Swapping AI_PROVIDER / AI_MODEL in .env changes behaviour with no code edits.
 */
export function getProviderConfig(): AiProviderConfig {
  const rawProvider = readEnv('AI_PROVIDER', DEFAULT_PROVIDER).toLowerCase()
  const provider = (['groq', 'openai-compatible', 'openai'] as const).includes(rawProvider as AiProviderName)
    ? (rawProvider as AiProviderName)
    : throwUnsupportedProvider(rawProvider)
  const model = readEnv('AI_MODEL', DEFAULT_MODEL)
  return { provider, model }
}

function throwUnsupportedProvider(provider: string): never {
  throw new Error(
    `Unsupported AI_PROVIDER "${provider}". Set AI_PROVIDER to one of: groq, openai-compatible, openai.`,
  )
}

/**
 * Build the language model instance for the configured provider.
 * Pass an explicit modelId to override AI_MODEL for a single call.
 */
export function getModel(modelId?: string): LanguageModel {
  const { provider, model } = getProviderConfig()
  const id = modelId ?? model

  switch (provider) {
    case 'groq': {
      const groq = createGroq({ apiKey: process.env.GROQ_API_KEY })
      return groq(id)
    }
    case 'openai-compatible':
    case 'openai': {
      const openaiCompatible = createOpenAICompatible({
        name: 'openai-compatible',
        baseURL: process.env.OPENAI_BASE_URL || process.env.AI_BASE_URL || 'https://api.openai.com/v1',
        apiKey: process.env.OPENAI_API_KEY || process.env.AI_API_KEY,
      })
      return openaiCompatible(id)
    }
  }
}

export interface GenerateStructuredOptions<T> {
  schema: z.ZodType<T>
  system?: string
  prompt?: string
  messages?: Parameters<typeof generateObject>[0]['messages']
  model?: string
  temperature?: number
}

export type AiFailureKind = 'daily_quota' | 'rate_limit' | 'timeout' | 'unavailable' | 'unknown'

function readPositiveInt(name: string, fallback: number): number {
  const value = Number(process.env[name])
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : fallback
}

/** Per-attempt ceiling. Slow reasoning models can legitimately need >45s. */
const ATTEMPT_TIMEOUT_MS = readPositiveInt('AI_ATTEMPT_TIMEOUT_MS', 75_000)
/** Hard ceiling for one structured generation, including retries and fallbacks. */
const CALL_BUDGET_MS = readPositiveInt('AI_CALL_BUDGET_MS', 180_000)

function errorStatus(error: unknown): number | undefined {
  const err = error as {
    statusCode?: number
    lastError?: { statusCode?: number }
    cause?: { statusCode?: number }
  } | null
  return err?.statusCode ?? err?.lastError?.statusCode ?? err?.cause?.statusCode
}

function errorText(error: unknown): string {
  const err = error as {
    message?: string
    responseBody?: string
    lastError?: { message?: string; responseBody?: string }
    cause?: { message?: string }
  } | null
  return [err?.message, err?.responseBody, err?.lastError?.message, err?.lastError?.responseBody, err?.cause?.message]
    .filter(Boolean)
    .join(' ')
}

/**
 * Classify a provider failure so callers can decide whether waiting can help.
 * A daily token quota (Groq TPD) never recovers within a request, so it must
 * fail fast instead of retrying for minutes.
 */
export function classifyAiFailure(error: unknown): AiFailureKind {
  const status = errorStatus(error)
  const text = errorText(error)
  const name = (error as { name?: string } | null)?.name ?? ''
  if (/tokens per day|\bTPD\b|per day \(TPD\)/i.test(text)) return 'daily_quota'
  if (status === 429 || /rate.?limit|tokens per minute|\bTPM\b|\bRPM\b|try again in/i.test(text)) {
    return 'rate_limit'
  }
  if (/AbortError|TimeoutError/i.test(name)) return 'timeout'
  if (
    (typeof status === 'number' && status >= 500 && status < 600) ||
    /overloaded|service unavailable|bad gateway|timed? ?out|abort|ECONNRESET|ETIMEDOUT/i.test(text)
  ) {
    return 'unavailable'
  }
  return 'unknown'
}

/** Extra models to try (in order) when the primary model's daily quota is spent. */
export function getFallbackModels(): string[] {
  return readEnv('AI_FALLBACK_MODELS', '')
    .split(',')
    .map((model) => model.trim())
    .filter(Boolean)
}

/**
 * Extract a safe retry delay in milliseconds from an AI provider rate-limit
 * error (checking headers and Groq's "try again in X.XXs" message).
 * Returns null if the error does not look like a transient rate limit / 5xx.
 */
export function extractTransientRetryDelayMs(error: unknown, attempt: number): number | null {
  // A spent daily quota will not recover while the user waits, and its
  // "try again in Xm" hint is misleading — let the caller fall back or fail fast.
  if (classifyAiFailure(error) === 'daily_quota') return null

  const err = error as {
    statusCode?: number
    message?: string
    responseBody?: string
    responseHeaders?: Record<string, string | undefined>
    lastError?: {
      statusCode?: number
      message?: string
      responseBody?: string
      responseHeaders?: Record<string, string | undefined>
    }
    cause?: { statusCode?: number; message?: string }
  } | null

  const status = err?.statusCode ?? err?.lastError?.statusCode ?? err?.cause?.statusCode
  const combinedText = [
    err?.message,
    err?.responseBody,
    err?.lastError?.message,
    err?.lastError?.responseBody,
    err?.cause?.message,
  ]
    .filter(Boolean)
    .join(' ')

  const isRateLimit =
    status === 429 || /rate.?limit|429|tokens per minute|\bTPM\b|\bRPM\b|try again in/i.test(combinedText)
  const isServerTransient =
    (typeof status === 'number' && status >= 500 && status < 600) ||
    /overloaded|service unavailable|bad gateway|timed? ?out|abort|ECONNRESET|ETIMEDOUT/i.test(combinedText) ||
    (error instanceof Error && /AbortError|TimeoutError/i.test(error.name))

  if (!isRateLimit && !isServerTransient) return null

  const headers = err?.responseHeaders ?? err?.lastError?.responseHeaders ?? {}
  const retryAfterMsRaw = headers['retry-after-ms'] ?? headers['Retry-After-Ms']
  if (retryAfterMsRaw && Number.isFinite(Number(retryAfterMsRaw))) {
    return Math.min(65_000, Math.max(1_500, Math.ceil(Number(retryAfterMsRaw)) + 1_200))
  }
  const retryAfterRaw = headers['retry-after'] ?? headers['Retry-After']
  if (retryAfterRaw && Number.isFinite(Number(retryAfterRaw))) {
    return Math.min(65_000, Math.max(1_500, Math.ceil(Number(retryAfterRaw) * 1000) + 1_200))
  }

  const msMatch = combinedText.match(/try again in\s+(\d+(?:\.\d+)?)\s*ms/i)
  if (msMatch) {
    return Math.min(65_000, Math.max(1_500, Math.ceil(Number(msMatch[1])) + 1_200))
  }
  const secMatch = combinedText.match(/try again in\s+(?:(\d+)m)?\s*(\d+(?:\.\d+)?)\s*s/i)
  if (secMatch) {
    const mins = secMatch[1] ? Number(secMatch[1]) : 0
    const secs = Number(secMatch[2])
    return Math.min(65_000, Math.max(1_500, Math.ceil((mins * 60 + secs) * 1000) + 1_200))
  }

  return Math.min(45_000, 3_000 * (attempt + 1))
}

let aiCallQueue: Promise<void> = Promise.resolve()

function enqueueAiCall<T>(fn: () => Promise<T>): Promise<T> {
  const next = aiCallQueue.then(fn, fn)
  aiCallQueue = next.then(
    () => undefined,
    () => undefined,
  )
  return next
}

/**
 * Structured generation wrapper around Vercel AI SDK `generateObject`.
 * Serializes calls in-process and retries 429 rate-limit / transient errors
 * using the provider's retry-after hint so burst batches stay within TPM limits.
 */
export async function generateStructured<T>(options: GenerateStructuredOptions<T>): Promise<T> {
  const { schema, system, prompt, messages, model, temperature } = options
  const settings = typeof temperature === 'number' ? { temperature } : {}
  const systemPrompt = system ? { system } : {}

  const { provider, model: primaryModel } = getProviderConfig()
  const groqOptions = provider === 'groq' ? { providerOptions: { groq: { reasoningEffort: 'low' as const } } } : {}
  const chain = model
    ? [model]
    : [primaryModel, ...getFallbackModels().filter((candidate) => candidate !== primaryModel)]

  return enqueueAiCall(async () => {
    const maxAttempts = 6
    const deadline = Date.now() + CALL_BUDGET_MS
    let lastError: unknown = null

    for (const modelId of chain) {
      const modelInstance = getModel(modelId)
      for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
        const remainingMs = deadline - Date.now()
        if (remainingMs <= 0) throw lastError ?? new Error('ai_call_budget_exhausted')

        try {
          const result = messages
            ? await generateObject({
                model: modelInstance,
                schema,
                maxRetries: 0,
                abortSignal: AbortSignal.timeout(Math.min(ATTEMPT_TIMEOUT_MS, remainingMs)),
                ...settings,
                ...systemPrompt,
                ...groqOptions,
                messages,
              })
            : await generateObject({
                model: modelInstance,
                schema,
                maxRetries: 0,
                abortSignal: AbortSignal.timeout(Math.min(ATTEMPT_TIMEOUT_MS, remainingMs)),
                ...settings,
                ...systemPrompt,
                ...groqOptions,
                prompt: prompt ?? '',
              })
          return normalizeAiStrings(result.object)
        } catch (error) {
          lastError = error
          // A spent daily quota cannot recover during this request: move on to
          // the next configured model (if any) instead of waiting minutes.
          if (classifyAiFailure(error) === 'daily_quota') break

          const delayMs = extractTransientRetryDelayMs(error, attempt)
          const isSchemaMiss =
            !delayMs &&
            error instanceof Error &&
            /NoObjectGeneratedError|JSON|schema|parse/i.test(`${error.name} ${error.message}`)
          const canRetry = delayMs !== null || (isSchemaMiss && attempt < 2)
          if (attempt < maxAttempts - 1 && canRetry) {
            const waitMs = delayMs ?? 1_500
            if (Date.now() + waitMs >= deadline) throw error
            await new Promise((resolve) => setTimeout(resolve, waitMs))
            continue
          }
          throw error
        }
      }
    }

    throw lastError instanceof Error ? lastError : new Error('ai_generation_failed')
  })
}