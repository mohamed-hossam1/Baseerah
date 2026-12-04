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

// prepare: false is required for Supabase's Transaction Pooler (pgBouncer).
const sql = postgres(connectionString, { prepare: false })

async function main() {
  await sql`
    CREATE TABLE IF NOT EXISTS screening_calls (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      candidate_id uuid NOT NULL UNIQUE REFERENCES candidates(id) ON DELETE CASCADE,
      job_id uuid NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
      workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
      status text NOT NULL DEFAULT 'in_progress',
      questions jsonb NOT NULL DEFAULT '[]'::jsonb,
      general_notes text NOT NULL DEFAULT '',
      completed_at timestamptz,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `
  await sql`CREATE INDEX IF NOT EXISTS screening_calls_job_id_idx ON screening_calls (job_id)`
  await sql`CREATE INDEX IF NOT EXISTS screening_calls_workspace_id_idx ON screening_calls (workspace_id)`

  await sql`
    CREATE TABLE IF NOT EXISTS score_overrides (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      candidate_id uuid NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
      job_id uuid NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
      workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
      actor_user_id uuid NOT NULL,
      actor_email text NOT NULL,
      target_type text NOT NULL,
      criterion_id text,
      criterion_name text,
      previous_value text NOT NULL,
      new_value text NOT NULL,
      reason text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `
  await sql`CREATE INDEX IF NOT EXISTS score_overrides_job_id_idx ON score_overrides (job_id)`
  await sql`CREATE INDEX IF NOT EXISTS score_overrides_workspace_id_idx ON score_overrides (workspace_id)`
  await sql`CREATE INDEX IF NOT EXISTS score_overrides_candidate_id_idx ON score_overrides (candidate_id, created_at)`

  console.log('screening_calls and score_overrides tables ensured')
}

main()
  .then(() => sql.end())
  .then(() => process.exit(0))
  .catch(async (error) => {
    console.error(error)
    await sql.end()
    process.exit(1)
  })