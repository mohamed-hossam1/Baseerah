# Env-Configurable AI Provider via Vercel AI SDK and Server-Side Parsing

We use the Vercel AI SDK (`ai`) behind a single factory (`src/lib/ai/provider.ts`) configured by `.env` (`AI_PROVIDER`, `AI_MODEL`), defaulting to Groq, and extract CV text server-side with `liteparse_parser` before calling the model.

## Considered Options

- **Direct Gemini multimodal PDF upload**: Send raw PDF binaries directly to Gemini without a separate parser. Rejected because we default to Groq (which does not accept raw PDF binaries) and want zero-code provider switching via `.env`.

## Consequences

- Switching between Groq, OpenAI, Anthropic, or Google requires only updating `.env` and restarting.
- Prompt-injection defenses must wrap extracted CV text as untrusted data before passing it to `generateObject`.
