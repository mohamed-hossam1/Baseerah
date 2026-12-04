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
    CREATE TABLE IF NOT EXISTS decision_cards (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      candidate_id uuid NOT NULL UNIQUE REFERENCES candidates(id) ON DELETE CASCADE,
      job_id uuid NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
      workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
      effective_overall_match integer NOT NULL,
      ai_overall_match integer NOT NULL,
      verified_skills jsonb NOT NULL DEFAULT '[]'::jsonb,
      open_risks jsonb NOT NULL DEFAULT '[]'::jsonb,
      hr_notes text NOT NULL DEFAULT '',
      recommendation text NOT NULL,
      recommendation_summary text NOT NULL,
      screening_call_status text NOT NULL DEFAULT 'not_started',
      is_shortlisted boolean NOT NULL DEFAULT false,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `
  await sql`CREATE INDEX IF NOT EXISTS decision_cards_job_id_idx ON decision_cards (job_id)`
  await sql`CREATE INDEX IF NOT EXISTS decision_cards_workspace_id_idx ON decision_cards (workspace_id)`

  await sql`
    CREATE TABLE IF NOT EXISTS shortlist_links (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      job_id uuid NOT NULL UNIQUE REFERENCES jobs(id) ON DELETE CASCADE,
      workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
      token text NOT NULL UNIQUE,
      is_active boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `
  await sql`CREATE INDEX IF NOT EXISTS shortlist_links_workspace_id_idx ON shortlist_links (workspace_id)`

  console.log('decision_cards and shortlist_links tables ensured')
}

main()
  .then(() => sql.end())
  .then(() => process.exit(0))
  .catch(async (error) => {
    console.error(error)
    await sql.end()
    process.exit(1)
  })