import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

/**
 * Returns true if the Supabase client is properly configured with real
 * credentials (not placeholder values).
 */
export function isSupabaseConfigured(): boolean {
  return Boolean(
    supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-') &&
    !supabaseAnonKey.includes('your-') &&
    supabaseUrl.startsWith('https://') &&
    supabaseUrl.includes('.supabase.co')
  );
}

// Only create a real client if configured; otherwise provide a dummy that
// won't be called (the AuthProvider guards all usage).
let _supabase: SupabaseClient;

if (isSupabaseConfigured()) {
  _supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  });
} else {
  // Lazy-create on first access so we don't crash at import time.
  // The AuthProvider will show a config error before any DB call is made.
  _supabase = new Proxy({} as SupabaseClient, {
    get(_target, prop) {
      // Allow checking properties without throwing
      if (prop === 'auth') {
        return new Proxy({} as SupabaseClient['auth'], {
          get() {
            return () =>
              Promise.resolve({
                data: { session: null, user: null },
                error: new Error('Supabase not configured'),
              });
          },
        });
      }
      if (prop === 'from') {
        return () => ({
          select: () => ({ data: null, error: new Error('Supabase not configured') }),
          insert: () => ({ data: null, error: new Error('Supabase not configured') }),
          update: () => ({ data: null, error: new Error('Supabase not configured') }),
          delete: () => ({ data: null, error: new Error('Supabase not configured') }),
        });
      }
      return undefined;
    },
  });
}

export const supabase = _supabase;
