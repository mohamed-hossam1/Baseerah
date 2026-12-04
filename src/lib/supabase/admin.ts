import 'server-only'

import { createClient } from '@supabase/supabase-js'
import { publicSupabaseConfig, serviceRoleKey } from '@/lib/supabase-config'

export function createAdminClient() {
  const { url } = publicSupabaseConfig()
  return createClient(url, serviceRoleKey(), {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}