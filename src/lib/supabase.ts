import { createClient } from '@supabase/supabase-js'

// Vite reads .env.local at startup and exposes variables starting
// with VITE_ through import.meta.env (like os.environ in Python).
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !key) {
  throw new Error('Missing Supabase settings: copy .env.example to .env.local and fill it in.')
}

// One shared client for the whole app. Other files import `supabase` from here.
export const supabase = createClient(url, key)
