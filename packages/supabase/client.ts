import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export function createAmeliaSupabaseClient(
  url?: string,
  anonKey?: string
): SupabaseClient | null {
  if (!url || !anonKey) return null;
  return createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  });
}
