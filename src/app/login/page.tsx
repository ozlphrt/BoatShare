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
  ShieldCheck,
  UserPlus,
  LogIn,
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

  // Load remembered email on mount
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
      
      // Step 1: Attempt to sign in
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: password,
      });

      if (!signInError && signInData?.session) {
        // Check if MFA (TOTP / Google Authenticator) is required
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
              text: 'Enter the 6-digit verification code from your Google Authenticator app.',
            });
            return;
          }
        }

        // Successfully logged in
        await handleSuccessRedirect(cleanEmail);
        return;
      }

      // Step 2: If sign-in failed with invalid credentials, it may be the user's first time.
      // Auto-attempt sign-up so first-time users are stored in the DB seamlessly!
      if (
        signInError &&
        (signInError.message.toLowerCase().includes('invalid login credentials') ||
          signInError.status === 400)
      ) {
        if (password.length < 6) {
          setStatusMessage({
            type: 'error',
            text: 'Invalid credentials. If this is your first time, password must be at least 6 characters.',
          });
          setIsLoading(false);
          return;
        }

        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password: password,
        });

        if (!signUpError && signUpData?.session) {
          // Created and logged in immediately!
          await handleSuccessRedirect(cleanEmail);
          return;
        }

        if (signUpError) {
          if (
            signUpError.message.toLowerCase().includes('user already registered') ||
            signUpError.message.toLowerCase().includes('already exists') ||
            (signUpError as { code?: string }).code === 'user_already_exists'
          ) {
            // User definitely exists, so the password was wrong
            setStatusMessage({
              type: 'error',
              text: 'This email is already registered, but the password entered was incorrect. If you forgot the password, you can reset or delete the user in Supabase Dashboard -> Authentication -> Users to start fresh.',
            });
          } else if (
            (signUpError as { code?: string }).code === 'weak_password' ||
            signUpError.message.toLowerCase().includes('weak') ||
            signUpError.message.toLowerCase().includes('6 characters')
          ) {
            setStatusMessage({
              type: 'error',
              text: 'Password must be at least 6 characters long.',
            });
          } else if (signUpError.message.toLowerCase().includes('rate limit')) {
            setStatusMessage({
              type: 'error',
              text: 'Supabase email rate limit reached. In your Supabase Dashboard -> Authentication -> Providers -> Email, turn OFF "Confirm email" to enable instant registration without emails.',
            });
          } else {
            setStatusMessage({ type: 'error', text: signUpError.message });
          }
          setIsLoading(false);
          return;
        }

        if (signUpData?.user && !signUpData?.session) {
          setStatusMessage({
            type: 'info',
            text: 'Account registered! In Supabase Dashboard -> Authentication -> Providers -> Email, turn OFF "Confirm email" for instant zero-email logins.',
          });
          setIsLoading(false);
          return;
        }
      }

      // Step 3: Handle other sign-in errors
      if (signInError) {
        if (signInError.message.toLowerCase().includes('email not confirmed')) {
          setStatusMessage({
            type: 'error',
            text: 'Email not confirmed yet. To sign in without email confirmation, turn OFF "Confirm email" in Supabase Dashboard -> Authentication -> Providers -> Email.',
          });
        } else {
          setStatusMessage({ type: 'error', text: signInError.message });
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
      setStatusMessage({ type: 'error', text: 'Password must be at least 6 characters long.' });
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
          error.message.toLowerCase().includes('already exists') ||
          (error as { code?: string }).code === 'user_already_exists'
        ) {
          setStatusMessage({
            type: 'error',
            text: 'This email is already registered! Please switch to "Sign In" and enter your existing password, or reset it in Supabase Dashboard -> Authentication -> Users.',
          });
          setMode('signin');
        } else if (
          (error as { code?: string }).code === 'weak_password' ||
          error.message.toLowerCase().includes('weak') ||
          error.message.toLowerCase().includes('6 characters')
        ) {
          setStatusMessage({
            type: 'error',
            text: 'Password must be at least 6 characters long.',
          });
        } else if (error.message.toLowerCase().includes('rate limit')) {
          setStatusMessage({
            type: 'error',
            text: 'Supabase email rate limit reached. In your Supabase Dashboard -> Authentication -> Providers -> Email, turn OFF "Confirm email" to enable instant registration without emails.',
          });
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
        text: 'Account created! (Tip: Turn off "Confirm email" in Supabase -> Authentication -> Providers -> Email to skip confirmation emails).',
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
        text: err instanceof Error ? err.message : 'Invalid 2FA code. Please check Google Authenticator.',
      });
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
      <main className="w-full max-w-md mx-auto my-auto z-10 py-6">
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
          <div className="absolute top-4 right-4 text-amber-500/15 pointer-events-none">
            <Anchor className="w-8 h-8 rotate-12" />
          </div>

          {/* Mode Tabs */}
          {mode !== 'totp' ? (
            <div className="grid grid-cols-2 gap-1 p-1 bg-[#090D1A] rounded-xl border border-slate-800 mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setStatusMessage(null);
                }}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  mode === 'signin'
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In / Enter</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setStatusMessage(null);
                }}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  mode === 'signup'
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Create Account</span>
              </button>
            </div>
          ) : (
            <div className="mb-6 flex items-center justify-between">
              <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5 uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                Two-Factor Authentication
              </span>
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setStatusMessage(null);
                }}
                className="text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
            </div>
          )}

          {/* Title and Description */}
          <div className="mb-5">
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {mode === 'totp'
                ? 'Google Authenticator'
                : mode === 'signin'
                ? 'Sign In / Register'
                : 'Create Co-Owner Account'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              {mode === 'totp'
                ? 'Enter the 6-digit code from Google Authenticator.'
                : mode === 'signin'
                ? 'Enter email and password. First-time users are registered automatically.'
                : 'Set your password to register your account in the database.'}
            </p>
          </div>

          {/* Alert / Notification Banner */}
          {statusMessage && (
            <div
              className={`mb-4 p-3.5 rounded-xl border text-xs sm:text-sm flex items-start gap-2.5 ${
                statusMessage.type === 'error'
                  ? 'bg-rose-950/40 border-rose-500/40 text-rose-200'
                  : statusMessage.type === 'success'
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                  : 'bg-blue-950/40 border-blue-500/40 text-blue-200'
              }`}
            >
              {statusMessage.type === 'error' ? (
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              )}
              <span className="leading-relaxed">{statusMessage.text}</span>
            </div>
          )}

          {/* Form: Sign In or Sign Up */}
          {mode !== 'totp' ? (
            <form onSubmit={mode === 'signin' ? handleSignIn : handleSignUp} className="space-y-4">
              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5"
                >
                  Email Address
                </label>
                <div className="relative">
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="captain@example.com"
                    autoComplete="email"
                    className="w-full h-12 px-4 pl-11 rounded-xl bg-[#090D1A] border border-slate-700/80 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 text-sm sm:text-base transition-all"
                  />
                  <Mail className="w-5 h-5 text-slate-500 absolute left-3.5 top-3.5 pointer-events-none" />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="password"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
                  >
                    Password
                  </label>
                  <span className="text-[11px] text-amber-400/80">Min 6 characters</span>
                </div>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'signup' ? 'Choose a password' : '••••••••'}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    className="w-full h-12 px-4 pl-11 pr-11 rounded-xl bg-[#090D1A] border border-slate-700/80 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 text-sm sm:text-base transition-all"
                  />
                  <Lock className="w-5 h-5 text-slate-500 absolute left-3.5 top-3.5 pointer-events-none" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3.5 text-slate-500 hover:text-slate-300 p-0.5 focus:outline-none"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 mt-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm sm:text-base shadow-lg shadow-amber-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50 min-h-[44px]"
              >
                {isLoading ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                    Connecting...
                  </span>
                ) : (
                  <>
                    <span>{mode === 'signin' ? 'Sign In / Register' : 'Create Account'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Helper Links */}
              <div className="pt-2 text-center">
                {mode === 'signin' ? (
                  <p className="text-xs text-slate-400">
                    Entering for the first time? Just enter your desired password and click{' '}
                    <span className="text-amber-400 font-semibold">Sign In / Register</span>.
                  </p>
                ) : (
                  <p className="text-xs text-slate-400">
                    Already created your password?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setMode('signin');
                        setStatusMessage(null);
                      }}
                      className="text-amber-400 font-semibold hover:underline"
                    >
                      Sign In here
                    </button>
                  </p>
                )}
              </div>
            </form>
          ) : (
            /* Form: Google Authenticator TOTP Verification */
            <form onSubmit={handleVerifyTotp} className="space-y-4">
              <div>
                <label
                  htmlFor="totp"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5"
                >
                  <KeyRound className="w-4 h-4 text-amber-400" />
                  6-Digit Authenticator Code
                </label>
                <input
                  id="totp"
                  type="text"
                  required
                  maxLength={6}
                  autoComplete="one-time-code"
                  placeholder="000 000"
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                  className="w-full h-14 px-4 rounded-xl bg-[#090D1A] border border-slate-700 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-amber-500 text-2xl font-mono tracking-widest text-center"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm sm:text-base shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50 min-h-[44px]"
              >
                {isLoading ? (
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span>Verify & Sign In</span>
                )}
              </button>
            </form>
          )}

          {/* Security Badge */}
          <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-center gap-2 text-[11px] text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400/80" />
            <span>Encrypted passwords &amp; private boat log security</span>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-md mx-auto text-center text-xs text-slate-400 z-10 py-2">
        <p>MYBOYS · Vessel Operations &amp; Maintenance Log</p>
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
