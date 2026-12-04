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
  await sql`
    CREATE TABLE IF NOT EXISTS candidates (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      job_id uuid NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
      workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
      file_name text NOT NULL,
      mime_type text NOT NULL,
      file_size integer NOT NULL,
      file_hash text NOT NULL,
      storage_path text NOT NULL,
      consent_confirmed boolean NOT NULL DEFAULT false,
      status text NOT NULL DEFAULT 'parsing',
      error_code text,
      error_message text,
      is_duplicate boolean NOT NULL DEFAULT false,
      duplicate_of_candidate_id uuid,
      raw_text_length integer,
      blind_text text,
      redaction_stats jsonb NOT NULL DEFAULT '{"count":0,"categories":[]}'::jsonb,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `
  await sql`CREATE INDEX IF NOT EXISTS candidates_job_id_idx ON candidates (job_id)`
  await sql`CREATE INDEX IF NOT EXISTS candidates_workspace_id_idx ON candidates (workspace_id)`
  await sql`CREATE INDEX IF NOT EXISTS candidates_file_hash_idx ON candidates (job_id, file_hash)`
  console.log('candidates table ensured')
}

main()
  .then(() => sql.end())
  .then(() => process.exit(0))
  .catch(async (error) => {
    console.error(error)
    await sql.end()
    process.exit(1)
  })