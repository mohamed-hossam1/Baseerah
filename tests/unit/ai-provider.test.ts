import { test, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import {
  classifyAiFailure,
  extractTransientRetryDelayMs,
  getFallbackModels,
  getModel,
  getProviderConfig,
} from '../../src/lib/ai/provider'

function modelId(model: unknown): string {
  return (model as { modelId: string }).modelId
}

const KEYS = ['AI_PROVIDER', 'AI_MODEL', 'AI_FALLBACK_MODELS', 'GROQ_API_KEY', 'OPENAI_API_KEY', 'AI_API_KEY'] as const
const original: Record<string, string | undefined> = {}

for (const key of KEYS) original[key] = process.env[key]

afterEach(() => {
  for (const key of KEYS) {
    if (original[key] === undefined) delete process.env[key]
    else process.env[key] = original[key]
  }
})

test('defaults to groq and openai/gpt-oss-120b when env is unset', () => {
  delete process.env.AI_PROVIDER
  delete process.env.AI_MODEL
  const config = getProviderConfig()
  assert.equal(config.provider, 'groq')
  assert.equal(config.model, 'openai/gpt-oss-120b')
  const model = getModel()
  assert.equal(modelId(model), 'openai/gpt-oss-120b')
})

test('switches to a groq model purely via AI_MODEL', () => {
  process.env.AI_PROVIDER = 'groq'
  process.env.AI_MODEL = 'llama-3.3-70b-versatile'
  const config = getProviderConfig()
  assert.equal(config.provider, 'groq')
  assert.equal(config.model, 'llama-3.3-70b-versatile')
  assert.equal(modelId(getModel()), 'llama-3.3-70b-versatile')
})

test('switches to openai-compatible provider via AI_PROVIDER without code changes', () => {
  process.env.AI_PROVIDER = 'openai-compatible'
  process.env.AI_MODEL = 'gpt-4o-mini'
  process.env.OPENAI_API_KEY = 'test-key'
  const config = getProviderConfig()
  assert.equal(config.provider, 'openai-compatible')
  assert.equal(config.model, 'gpt-4o-mini')
  const model = getModel()
  assert.equal(modelId(model), 'gpt-4o-mini')
})

test('accepts the "openai" alias for the openai-compatible provider', () => {
  process.env.AI_PROVIDER = 'openai'
  process.env.AI_MODEL = 'gpt-4o'
  process.env.OPENAI_API_KEY = 'test-key'
  const config = getProviderConfig()
  assert.equal(config.provider, 'openai')
  assert.equal(modelId(getModel()), 'gpt-4o')
})

test('an explicit model id overrides AI_MODEL for a single call', () => {
  process.env.AI_PROVIDER = 'groq'
  process.env.AI_MODEL = 'openai/gpt-oss-120b'
  assert.equal(modelId(getModel('mixtral-8x7b-32768')), 'mixtral-8x7b-32768')
})

test('throws a helpful error for an unsupported provider', () => {
  process.env.AI_PROVIDER = 'anthropic'
  assert.throws(() => getProviderConfig(), /Unsupported AI_PROVIDER/)
})

test('extractTransientRetryDelayMs parses Groq TPM retry-after hints and ignores non-transient errors', () => {
  const groq429 = {
    statusCode: 429,
    message: 'Rate limit reached for model `openai/gpt-oss-120b` on tokens per minute (TPM): Limit 8000. Please try again in 18.42s.',
  }
  const delay = extractTransientRetryDelayMs(groq429, 0)
  assert.ok(delay !== null && delay >= 19_000 && delay <= 21_000)

  const header429 = {
    statusCode: 429,
    responseHeaders: { 'retry-after': '12' },
    message: 'Too many requests',
  }
  assert.equal(extractTransientRetryDelayMs(header429, 0), 13_200)

  const badRequest = { statusCode: 400, message: 'Invalid input' }
  assert.equal(extractTransientRetryDelayMs(badRequest, 0), null)
})

test('a spent daily token quota is not retried, unlike a per-minute rate limit', () => {
  const dailyQuota = {
    statusCode: 429,
    message:
      'Rate limit reached for model `openai/gpt-oss-120b` on tokens per day (TPD): Limit 200000, Used 199824. Please try again in 7m53s.',
  }
  assert.equal(classifyAiFailure(dailyQuota), 'daily_quota')
  assert.equal(extractTransientRetryDelayMs(dailyQuota, 0), null)

  const perMinute = {
    statusCode: 429,
    message: 'Rate limit reached for model `openai/gpt-oss-120b` on tokens per minute (TPM): Limit 8000.',
  }
  assert.equal(classifyAiFailure(perMinute), 'rate_limit')

  assert.equal(classifyAiFailure({ statusCode: 400, message: 'Invalid input' }), 'unknown')
})

test('getFallbackModels parses a comma-separated list and ignores blanks', () => {
  process.env.AI_FALLBACK_MODELS = 'openai/gpt-oss-20b, llama-3.3-70b-versatile ,'
  assert.deepEqual(getFallbackModels(), ['openai/gpt-oss-20b', 'llama-3.3-70b-versatile'])

  delete process.env.AI_FALLBACK_MODELS
  assert.deepEqual(getFallbackModels(), [])
})