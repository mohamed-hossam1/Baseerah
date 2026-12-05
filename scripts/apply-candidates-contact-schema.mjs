import postgres from 'postgres'
import { readFileSync } from 'node:fs'

function loadEnv() {
  const env = {}
  try {
    const raw = readFileSync(new URL('../.env', import.meta.url), 'utf8')
    for (const line of raw.split('\n')) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
      if (!match) continue
      env[match[1]] = match[2].replace(/^["']|["']$/g, '')
    }
  } catch {
    // fall back to process.env
  }
  return env
}

const fileEnv = loadEnv()
const connectionString = process.env.DATABASE_URL || fileEnv.DATABASE_URL
if (!connectionString) throw new Error('DATABASE_URL is not set')

const sql = postgres(connectionString, { prepare: false })

async function main() {
  await sql`ALTER TABLE candidates ADD COLUMN IF NOT EXISTS contact_name text`
  await sql`ALTER TABLE candidates ADD COLUMN IF NOT EXISTS contact_email text`
  await sql`ALTER TABLE candidates ADD COLUMN IF NOT EXISTS contact_phone text`
  await sql`ALTER TABLE candidates ADD COLUMN IF NOT EXISTS contact_linkedin text`
  console.log('candidates contact columns ensured')
}

main()
  .then(() => sql.end())
  .then(() => process.exit(0))
  .catch(async (error) => {
    console.error(error)
    await sql.end()
    process.exit(1)
  })