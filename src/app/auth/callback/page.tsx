'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Anchor } from 'lucide-react';

export default function AuthCallbackPage() {
  const router = useRouter();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function handleAuth() {
      try {
        const supabase = createClient();

        // 1. Check if there's a code in search params
        const params = new URLSearchParams(window.location.search);
        const code = params.get('code');

        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) {
            throw error;
          }
        }

        // 2. Also check if session is already present or from hash fragment
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session) {
          // Claim or create boat membership
          try {
            await supabase.rpc('claim_or_create_initial_boat');
          } catch (e) {
            console.warn('Boat claim warning:', e);
          }
          router.replace('/');
          return;
        }

        // If neither code nor session, listen for auth state change
        const { data: authListener } = supabase.auth.onAuthStateChange(
          async (event, currentSession) => {
            if (event === 'SIGNED_IN' && currentSession) {
              try {
                await supabase.rpc('claim_or_create_initial_boat');
              } catch (e) {
                console.warn('Boat claim warning:', e);
              }
              router.replace('/');
            }
          }
        );

        return () => {
          authListener.subscription.unsubscribe();
        };
      } catch (err: unknown) {
        console.error('Auth error:', err);
        setErrorMsg(err instanceof Error ? err.message : 'Authentication failed.');
      }
    }

    handleAuth();
  }, [router]);

  return (
    <div className="min-h-screen bg-[#080E1E] text-slate-100 flex flex-col items-center justify-center p-4">
      <div className="w-12 h-12 rounded-xl bg-[#111A33] border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4 shadow-lg">
        <Anchor className="w-6 h-6 animate-pulse" />
      </div>
      {errorMsg ? (
        <div className="text-center space-y-2 max-w-sm">
          <p className="text-rose-400 font-bold text-sm">{errorMsg}</p>
          <a
            href="./login"
            className="text-xs text-amber-400 hover:underline block pt-2"
          >
            Return to Sign In
          </a>
        </div>
      ) : (
        <div className="text-center space-y-1">
          <p className="text-base font-bold text-white">Verifying sign in...</p>
          <p className="text-xs text-slate-400">Opening MYBOYS boat log</p>
        </div>
      )}
    </div>
  );
}
