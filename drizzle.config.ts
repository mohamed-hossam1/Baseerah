import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { defineConfig } from 'drizzle-kit'

// drizzle-kit does not load .env automatically; parse it minimally here.
function loadEnv(): Record<string, string> {
  const env: Record<string, string> = {}
  try {
    const here = dirname(fileURLToPath(import.meta.url))
    const raw = readFileSync(resolve(here, '.env'), 'utf8')
    for (const line of raw.split('\n')) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
      if (!match) continue
      env[match[1]] = match[2].replace(/^["']|["']$/g, '')
    }
  } catch {
    // ignore; process.env may already carry the values
  }
  return env
}

const fileEnv = loadEnv()
const databaseUrl = process.env.DATABASE_URL || fileEnv.DATABASE_URL

if (!databaseUrl) {
  throw new Error('DATABASE_URL is not set. Add it to .env before running drizzle-kit.')
}

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './src/db/migrations',
  dialect: 'postgresql',
  dbCredentials: { url: databaseUrl },
})