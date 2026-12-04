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
    CREATE TABLE IF NOT EXISTS candidate_assessments (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      candidate_id uuid NOT NULL UNIQUE REFERENCES candidates(id) ON DELETE CASCADE,
      job_id uuid NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
      workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
      matrix_id uuid NOT NULL REFERENCES evaluation_matrices(id) ON DELETE CASCADE,
      matrix_version integer NOT NULL,
      ai_overall_match integer NOT NULL,
      effective_overall_match integer NOT NULL,
      fairness_rationale text NOT NULL,
      strengths jsonb NOT NULL DEFAULT '[]'::jsonb,
      claimed_items jsonb NOT NULL DEFAULT '[]'::jsonb,
      missing_must_haves jsonb NOT NULL DEFAULT '[]'::jsonb,
      criterion_results jsonb NOT NULL DEFAULT '[]'::jsonb,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `
  await sql`CREATE INDEX IF NOT EXISTS candidate_assessments_job_id_idx ON candidate_assessments (job_id)`
  await sql`CREATE INDEX IF NOT EXISTS candidate_assessments_workspace_id_idx ON candidate_assessments (workspace_id)`
  console.log('candidate_assessments table ensured')
}

main()
  .then(() => sql.end())
  .then(() => process.exit(0))
  .catch(async (error) => {
    console.error(error)
    await sql.end()
    process.exit(1)
  })