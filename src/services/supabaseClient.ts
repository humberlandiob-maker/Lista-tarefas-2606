import { createClient } from '@supabase/supabase-js';

const supabaseUrlRaw = (import.meta.env.VITE_SUPABASE_URL as string) || '';
// Remove trailing '/rest/v1/' if present, Supabase client expects the base project URL
const supabaseUrl = supabaseUrlRaw.replace(/\/rest\/v1\/?$/, '');
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string) || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase URL ou ANON KEY não configurados. Verifique .env.local.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
