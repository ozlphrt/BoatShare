'use client';

import { useState, useEffect } from 'react';
import { createClient, getSupabaseCredentials } from '@/lib/supabase/client';
import { Anchor, Compass, Mail, CheckCircle2, AlertCircle, ArrowRight, Settings, Database } from 'lucide-react';
import { SupabaseConfigModal } from '@/components/SupabaseConfigModal';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [isConfigured, setIsConfigured] = useState(true);

  useEffect(() => {
    const creds = getSupabaseCredentials();
    setIsConfigured(creds.isConfigured);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    const creds = getSupabaseCredentials();
    if (!creds.isConfigured) {
      setIsConfigModalOpen(true);
      setErrorMessage('Please connect your Supabase project before signing in.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const supabase = createClient();
      const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? (process.env.NODE_ENV === 'production' ? '/MYBOYS' : '');
      const redirectUrl = `${window.location.origin}${basePath}/auth/callback/`;
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim().toLowerCase(),
        options: {
          emailRedirectTo: redirectUrl,
        },
      });

      if (error) {
        setErrorMessage(error.message);
      } else {
        setIsSent(true);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'An unexpected error occurred';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#080E1E] text-slate-100 px-4 py-8 relative overflow-hidden chart-grid">
      {/* Background nautical chart accents */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none chart-lines" />
      <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-blue-600/5 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-amber-500/5 blur-3xl pointer-events-none" />

      {/* Top Header */}
      <header className="w-full max-w-md mx-auto pt-4 flex items-center justify-between z-10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-[#111A33] border border-amber-500/30 flex items-center justify-center shadow-lg shadow-black/40 text-amber-400">
            <Anchor className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-wider uppercase text-slate-100 flex items-center gap-1.5">
              MYBOYS
              <span className="text-xs font-mono font-medium tracking-normal text-amber-400/90 px-1.5 py-0.5 rounded bg-amber-400/10 border border-amber-400/20">
                LOG
              </span>
            </h1>
            <p className="text-xs text-slate-400">Shared Co-Owner Vessel Log</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsConfigModalOpen(true)}
          className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-amber-400 border border-slate-700/60 transition-colors"
          title="Supabase Settings"
          aria-label="Database Settings"
        >
          <Settings className="w-5 h-5" />
        </button>
      </header>

      {/* Main Card */}
      <main className="w-full max-w-md mx-auto my-auto z-10">
        {!isConfigured && (
          <div className="mb-4 p-3.5 rounded-2xl bg-amber-950/40 border border-amber-500/40 text-xs text-amber-200 flex items-center justify-between gap-3 shadow-lg">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Supabase project not connected yet.</span>
            </div>
            <button
              type="button"
              onClick={() => setIsConfigModalOpen(true)}
              className="px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 shrink-0 transition-colors"
            >
              Connect
            </button>
          </div>
        )}

        <div className="bg-[#0F172E] border border-slate-800/80 rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/60 backdrop-blur-sm relative">
          {/* Subtle brass anchor accent corner */}
          <div className="absolute top-4 right-4 text-amber-500/20 pointer-events-none">
            <Anchor className="w-8 h-8 rotate-12" />
          </div>

          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white tracking-tight">Sign In</h2>
            <p className="text-sm text-slate-300 mt-1">
              Enter your email to receive a secure sign-in magic link.
            </p>
          </div>

          {isSent ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#11875D]/15 border border-[#11875D]/40 text-emerald-200 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#11875D] shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-semibold text-white">Magic link sent!</p>
                  <p className="mt-1 text-slate-300">
                    We sent a sign-in link to <span className="font-mono text-amber-300">{email}</span>. Click the link in your email to open the boat log.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSent(false)}
                className="w-full py-3 text-sm text-slate-400 hover:text-slate-200 transition-colors"
              >
                Use a different email
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMessage && (
                <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-200 text-sm flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div>
                <label htmlFor="email" className="block text-xs font-medium uppercase tracking-wider text-slate-300 mb-1.5">
                  Co-Owner Email
                </label>
                <div className="relative">
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@example.com"
                    autoComplete="email"
                    className="w-full h-12 px-4 pl-11 rounded-xl bg-[#090D1A] border border-slate-700/80 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 text-base transition-all"
                  />
                  <Mail className="w-5 h-5 text-slate-500 absolute left-3.5 top-3.5 pointer-events-none" />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 mt-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-base shadow-lg shadow-amber-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50 min-h-[44px]"
              >
                {isLoading ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                    Sending link...
                  </span>
                ) : (
                  <>
                    <span>Send Magic Link</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <p className="text-xs text-center text-slate-400 pt-2">
                Authorized for registered boat co-owners. All entries and receipts are private.
              </p>
            </form>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-md mx-auto text-center text-xs text-slate-400 z-10 py-2">
        <p>MYBOYS · Vessel Operations & Maintenance Log</p>
        <p className="text-[11px] mt-0.5 text-slate-400">Timezone: Europe/Istanbul</p>
      </footer>

      {/* Supabase Connection Modal */}
      <SupabaseConfigModal
        isOpen={isConfigModalOpen}
        onClose={() => setIsConfigModalOpen(false)}
        onConfigured={() => setIsConfigured(true)}
      />
    </div>
  );
}
