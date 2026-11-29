'use client';

import { useState, useEffect } from 'react';
import { createClient, getSupabaseCredentials } from '@/lib/supabase/client';
import {
  Anchor,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Settings,
  Database,
  KeyRound,
} from 'lucide-react';
import { SupabaseConfigModal } from '@/components/SupabaseConfigModal';

type AuthMode = 'signin' | 'signup' | 'totp';

export default function LoginPage() {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [totpCode, setTotpCode] = useState('');
  const [mfaFactorId, setMfaFactorId] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'info' | 'error'; text: string } | null>(null);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [isConfigured, setIsConfigured] = useState(true);

  useEffect(() => {
    const creds = getSupabaseCredentials();
    setIsConfigured(creds.isConfigured);
    if (typeof window !== 'undefined') {
      const savedEmail = localStorage.getItem('MYBOYS_LAST_EMAIL');
      if (savedEmail) {
        setEmail(savedEmail);
      }
    }
  }, []);

  const handleSuccessRedirect = async (cleanEmail: string) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('MYBOYS_LAST_EMAIL', cleanEmail);
    }
    try {
      const supabase = createClient();
      await supabase.rpc('claim_or_create_initial_boat');
    } catch (err) {
      console.warn('Boat claim check:', err);
    }
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? (process.env.NODE_ENV === 'production' ? '/MYBOYS' : '');
    window.location.href = `${basePath}/`;
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setStatusMessage({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }
    if (!password) {
      setStatusMessage({ type: 'error', text: 'Please enter your password.' });
      return;
    }

    const creds = getSupabaseCredentials();
    if (!creds.isConfigured) {
      setIsConfigModalOpen(true);
      setStatusMessage({ type: 'error', text: 'Please connect your Supabase project before signing in.' });
      return;
    }

    setIsLoading(true);

    try {
      const supabase = createClient();

      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: password,
      });

      if (!signInError && signInData?.session) {
        // Check for MFA (Google Authenticator)
        const { data: mfaData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
        if (mfaData && mfaData.nextLevel === 'aal2' && mfaData.currentLevel !== 'aal2') {
          const factors = await supabase.auth.mfa.listFactors();
          const totpFactor = factors.data?.totp.find((f) => f.status === 'verified');
          if (totpFactor) {
            setMfaFactorId(totpFactor.id);
            setMode('totp');
            setIsLoading(false);
            setStatusMessage({
              type: 'info',
              text: 'Enter the 6-digit code from Google Authenticator.',
            });
            return;
          }
        }

        await handleSuccessRedirect(cleanEmail);
        return;
      }

      if (signInError) {
        if (signInError.message.toLowerCase().includes('email not confirmed')) {
          setStatusMessage({
            type: 'error',
            text: 'Email not confirmed yet. Disable "Confirm email" in Supabase Authentication settings for instant login.',
          });
        } else {
          setStatusMessage({
            type: 'error',
            text: 'Invalid email or password. If you haven’t set a password yet, please use Create Account.',
          });
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'An unexpected error occurred';
      setStatusMessage({ type: 'error', text: msg });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setStatusMessage({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }
    if (!password || password.length < 6) {
      setStatusMessage({ type: 'error', text: 'Password must be at least 6 characters.' });
      return;
    }

    const creds = getSupabaseCredentials();
    if (!creds.isConfigured) {
      setIsConfigModalOpen(true);
      setStatusMessage({ type: 'error', text: 'Please connect your Supabase project before signing in.' });
      return;
    }

    setIsLoading(true);

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password: password,
      });

      if (error) {
        if (
          error.message.toLowerCase().includes('user already registered') ||
          (error as { code?: string }).code === 'user_already_exists'
        ) {
          setStatusMessage({
            type: 'error',
            text: 'This email is already registered. Please use Sign In.',
          });
          setMode('signin');
        } else {
          setStatusMessage({ type: 'error', text: error.message });
        }
        setIsLoading(false);
        return;
      }

      if (data.session) {
        await handleSuccessRedirect(cleanEmail);
        return;
      }

      setStatusMessage({
        type: 'success',
        text: 'Account created! Please check your email or disable "Confirm email" in Supabase for instant access.',
      });
      setIsLoading(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'An error occurred during account creation';
      setStatusMessage({ type: 'error', text: msg });
      setIsLoading(false);
    }
  };

  const handleVerifyTotp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!totpCode.trim() || !mfaFactorId) {
      setStatusMessage({ type: 'error', text: 'Please enter the 6-digit code.' });
      return;
    }

    setIsLoading(true);
    setStatusMessage(null);

    try {
      const supabase = createClient();
      const challenge = await supabase.auth.mfa.challenge({ factorId: mfaFactorId });
      if (challenge.error) throw challenge.error;

      const verify = await supabase.auth.mfa.verify({
        factorId: mfaFactorId,
        challengeId: challenge.data.id,
        code: totpCode.trim(),
      });

      if (verify.error) throw verify.error;

      await handleSuccessRedirect(email.trim().toLowerCase());
    } catch (err: unknown) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Invalid code from Google Authenticator.',
      });
      setIsLoading(false);
    }
  };

  return (
        <div className="min-h-screen flex flex-col justify-between bg-[#0d121c] text-slate-100 px-4 py-8 chart-grid">
          {/* Header */}
          <header className="w-full max-w-md mx-auto pt-2 flex items-center justify-between z-10">
            <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-[#17202d] border border-slate-700/60 flex items-center justify-center text-[#c4863e] shadow-sm">
                  <Anchor className="w-5 h-5" />
                </div>
                    <div className="flex items-center gap-2">
                      <h1 className="text-xl font-bold tracking-wider uppercase text-slate-100">
                        MYBOYS
                      </h1>
                      <span className="text-xs font-mono font-medium text-[#c4863e] px-1.5 py-0.5 rounded bg-[#c4863e]/10 border border-[#c4863e]/25">
                        LOG
                      </span>
                    </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsConfigModalOpen(true)}
                  className="p-2.5 rounded-xl bg-[#17202d] hover:bg-[#1f2b3d] text-slate-400 hover:text-slate-200 border border-slate-700/60 transition-colors"
                  title="Supabase Settings"
                  aria-label="Database Settings"
                >
                  <Settings className="w-5 h-5" />
                </button>
              </header>

              {/* Main Card */}
                <main className="w-full max-w-md mx-auto my-auto z-10 py-4">
                  {!isConfigured && (
                      <div className="mb-4 p-3 rounded-xl bg-amber-950/30 border border-amber-600/30 text-sm text-amber-200 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Database className="w-4 h-4 text-[#c4863e] shrink-0" />
                          <span>Database not connected.</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsConfigModalOpen(true)}
                          className="px-3 py-1 rounded-lg bg-[#b87c3a] text-slate-950 font-semibold hover:bg-[#a66f33] shrink-0 transition-colors text-xs"
                        >
                          Connect
                        </button>
                      </div>
        )}

                        <div className="bg-[#151b26] border border-[#232d3d] rounded-2xl p-6 sm:p-7 shadow-xl relative">
                          {/* Tabs */}
                          {mode !== 'totp' ? (
                              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#0e131d] rounded-xl border border-[#202938] mb-6">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setMode('signin');
                                    setStatusMessage(null);
                                  }}
                                  className={`py-2.5 px-3 rounded-lg text-sm font-semibold transition-all ${
                                    mode === 'signin'
                                      ? 'bg-[#222c3d] text-slate-100 border border-[#2e3b50] shadow-sm'
                                      : 'text-slate-400 hover:text-slate-200'
                                  }`}
                                >
                                  Sign In
                                </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setStatusMessage(null);
                }}
                                  className = {`py-2.5 px-3 rounded-lg text-sm font-semibold transition-all ${mode === 'signup'
                                        ? 'bg-[#222c3d] text-slate-100 border border-[#2e3b50] shadow-sm'
                                        : 'text-slate-400 hover:text-slate-200'
                                    }`}
              >
                                Create Account
                              </button>
                            </div>
                          ) : (
                                <div className="mb-5 flex items-center justify-between">
                                  <span className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
                                    <KeyRound className="w-4 h-4 text-[#c4863e]" />
                                    Two-Factor Code
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setMode('signin');
                                      setStatusMessage(null);
                                    }}
                                    className="text-sm text-slate-400 hover:text-slate-200"
                                  >
                                    Back
                                  </button>
                                </div>
          )}

                                {/* Title */}
                                <h2 className="text-2xl font-bold text-slate-100 mb-5">
                                  {mode === 'totp'
                                    ? 'Google Authenticator'
                                    : mode === 'signin'
                                      ? 'Sign In'
                                      : 'Create Account'}
                                </h2>

                                {/* Alert Message */}
                                {statusMessage && (
                                  <div
                                    className={`p-3.5 rounded-xl border text-sm flex items-start gap-2.5 mb-5 ${
                                      statusMessage.type === 'error'
                                        ? 'bg-rose-950/30 border-rose-500/30 text-rose-200'
                                        : statusMessage.type === 'success'
                                          ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-200'
                                          : 'bg-slate-800/50 border-slate-700 text-slate-200'
                                    }`}
                                  >
              {statusMessage.type === 'error' ? (
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              )}
              <span className="leading-relaxed">{statusMessage.text}</span>
            </div>
          )}

          {/* Sign In or Sign Up Form */}
          {mode !== 'totp' ? (
            <form onSubmit={mode === 'signin' ? handleSignIn : handleSignUp} className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-slate-200 mb-1.5"
                >
                  Email
                </label>
                <div className="relative">
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    autoComplete="email"
                    className="w-full h-13 px-4 pl-11 rounded-xl bg-[#0e131d] border border-[#263345] text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#425570] text-base transition-colors"
                  />
                  <Mail className="w-5 h-5 text-slate-500 absolute left-3.5 top-4 pointer-events-none" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="password"
                    className="block text-sm font-medium text-slate-200"
                  >
                    Password
                  </label>
                  {mode === 'signup' && (
                    <span className="text-xs text-slate-400">Min 6 characters</span>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    className="w-full h-13 px-4 pl-11 pr-11 rounded-xl bg-[#0e131d] border border-[#263345] text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#425570] text-base transition-colors"
                  />
                  <Lock className="w-5 h-5 text-slate-500 absolute left-3.5 top-4 pointer-events-none" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3.5 text-slate-500 hover:text-slate-300 p-1"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-13 mt-2 rounded-xl bg-[#b87c3a] hover:bg-[#a66f33] active:bg-[#96632c] text-[#0d121c] font-semibold text-base shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50 min-h-[48px]"
              >
                {isLoading ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="w-5 h-5 border-2 border-[#0d121c] border-t-transparent rounded-full animate-spin" />
                    Please wait...
                  </span>
                ) : (
                  <>
                    <span>{mode === 'signin' ? 'Sign In' : 'Create Account'}</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>

              <div className="pt-2 text-center">
                {mode === 'signin' ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signup');
                      setStatusMessage(null);
                    }}
                    className="text-sm text-slate-400 hover:text-[#c4863e] transition-colors"
                  >
                    Need an account? Create one
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signin');
                      setStatusMessage(null);
                    }}
                    className="text-sm text-slate-400 hover:text-[#c4863e] transition-colors"
                  >
                    Already have an account? Sign in
                  </button>
                )}
              </div>
            </form>
          ) : (
            /* Google Authenticator Form */
            <form onSubmit={handleVerifyTotp} className="space-y-4">
              <div>
                <label
                  htmlFor="totp"
                  className="block text-sm font-medium text-slate-200 mb-1.5"
                >
                  6-Digit Authenticator Code
                </label>
                <input
                  id="totp"
                  type="text"
                  required
                  maxLength={6}
                  autoComplete="one-time-code"
                  placeholder="000000"
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                  className="w-full h-14 px-4 rounded-xl bg-[#0e131d] border border-[#263345] text-slate-100 placeholder-slate-600 focus:outline-none focus:border-[#425570] text-2xl font-mono tracking-widest text-center"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-13 rounded-xl bg-[#2e7d5b] hover:bg-[#25694c] text-white font-semibold text-base shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50 min-h-[48px]"
              >
                {isLoading ? (
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span>Verify & Sign In</span>
                )}
              </button>
            </form>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-md mx-auto text-center text-xs text-slate-500 z-10 py-1">
        <p>MYBOYS</p>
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
