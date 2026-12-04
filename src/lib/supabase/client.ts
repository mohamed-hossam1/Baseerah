'use client'

import { createBrowserClient } from '@supabase/ssr'
import { publicSupabaseConfig } from '@/lib/supabase-config'

export function createClient() {
  const { url, key, cookieName } = publicSupabaseConfig()
  return createBrowserClient(url, key, { cookieOptions: { name: cookieName } })
}