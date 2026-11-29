import { createClient as createSupabaseClient } from '@supabase/supabase-js';

const FALLBACK_URL = 'https://placeholder.supabase.co';
const FALLBACK_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.e30.placeholder_key';

export function getSupabaseCredentials(): { url: string; key: string; isConfigured: boolean } {
  // 1. Check build-time environment variables
  const envUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const envKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (envUrl && envKey && !envUrl.includes('placeholder')) {
    return { url: envUrl, key: envKey, isConfigured: true };
  }

  // 2. Check browser localStorage if available
  if (typeof window !== 'undefined') {
    const localUrl = localStorage.getItem('MYBOYS_SUPABASE_URL');
    const localKey = localStorage.getItem('MYBOYS_SUPABASE_ANON_KEY');
    if (localUrl && localKey) {
      return { url: localUrl, key: localKey, isConfigured: true };
    }
  }

  return {
    url: FALLBACK_URL,
    key: FALLBACK_KEY,
    isConfigured: false,
  };
}

export function saveLocalSupabaseCredentials(url: string, key: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('MYBOYS_SUPABASE_URL', url.trim());
    localStorage.setItem('MYBOYS_SUPABASE_ANON_KEY', key.trim());
  }
}

export function clearLocalSupabaseCredentials() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('MYBOYS_SUPABASE_URL');
    localStorage.removeItem('MYBOYS_SUPABASE_ANON_KEY');
  }
}

export function createClient() {
  const { url, key } = getSupabaseCredentials();
  return createSupabaseClient(url, key, {
    auth: {
      flowType: 'implicit', // Enables cross-browser & mobile email client compatibility
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storage: typeof window !== 'undefined' ? window.localStorage : undefined,
    },
  });
}
