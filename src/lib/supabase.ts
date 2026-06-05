import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

/** True when no real Supabase project is configured — app runs entirely on mock data */
export const DEMO_MODE =
  !supabaseUrl ||
  supabaseUrl.includes('placeholder') ||
  supabaseUrl === 'https://placeholder.supabase.co'
