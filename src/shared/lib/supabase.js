import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !key) throw new Error('Supabase is not configured. Copy .env.example to .env.local and fill in the project URL and publishable key.')

// The one Supabase client for the storefronts and the admin.
// The publishable key is safe in the browser: what it may read or write is decided by row-level security.
export const supabase = createClient(url, key)
