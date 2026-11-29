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

let cachedClient: ReturnType<typeof createSupabaseClient> | null = null;
let lastUrl: string | null = null;
let lastKey: string | null = null;

export function saveLocalSupabaseCredentials(url: string, key: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('MYBOYS_SUPABASE_URL', url.trim());
    localStorage.setItem('MYBOYS_SUPABASE_ANON_KEY', key.trim());
  }
  cachedClient = null;
}

export function clearLocalSupabaseCredentials() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('MYBOYS_SUPABASE_URL');
    localStorage.removeItem('MYBOYS_SUPABASE_ANON_KEY');
  }
  cachedClient = null;
}

export function createClient() {
  const { url, key } = getSupabaseCredentials();

  // Return singleton client to avoid multiple GoTrueClient warnings in browser
  if (cachedClient && lastUrl === url && lastKey === key) {
    return cachedClient;
  }

  lastUrl = url;
  lastKey = key;

  cachedClient = createSupabaseClient(url, key, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storage: typeof window !== 'undefined' ? window.localStorage : undefined,
    },
  });

  return cachedClient;
}
