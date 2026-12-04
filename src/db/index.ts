import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import * as schema from './schema'

const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  throw new Error('DATABASE_URL is not set. Add it to .env before using the database.')
}

// prepare: false is required for Supabase's Transaction Pooler (pgBouncer) which
// does not support prepared statements.
const client = postgres(connectionString, { prepare: false })

export const db = drizzle(client, { schema })
export { client }
export * from './schema'