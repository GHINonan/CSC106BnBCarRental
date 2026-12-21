import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// Keep the interface usable when a teammate hasn't configured their local environment yet.
export const supabase = url && key ? createClient(url, key) : null

export function requireSupabase() {
  if (!supabase) {
    throw new Error('Database connection is not configured. Copy .env.example to .env.local and add your project URL and publishable key, then restart Vite.')
  }
  return supabase
}
