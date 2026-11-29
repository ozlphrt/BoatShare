'use client';

import React, { useState } from 'react';
import { Database, Key, CheckCircle2, X } from 'lucide-react';
import { saveLocalSupabaseCredentials, getSupabaseCredentials } from '@/lib/supabase/client';

interface SupabaseConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigured: () => void;
}

export function SupabaseConfigModal({
  isOpen,
  onClose,
  onConfigured,
}: SupabaseConfigModalProps) {
  const currentCreds = getSupabaseCredentials();
  const [url, setUrl] = useState(currentCreds.isConfigured ? currentCreds.url : '');
  const [key, setKey] = useState(currentCreds.isConfigured ? currentCreds.key : '');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.startsWith('https://')) {
      setErrorMsg('Supabase URL must start with https://');
      return;
    }
    if (!key.trim()) {
      setErrorMsg('Please enter your Supabase Anon Key.');
      return;
    }

    saveLocalSupabaseCredentials(url, key);
    onConfigured();
    onClose();
    window.location.reload();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-md bg-[#0F172E] border border-slate-700 rounded-2xl shadow-2xl p-6 text-slate-100">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-emerald-950/60 text-emerald-400 border border-emerald-800/60">
              <Database className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-white">Connect Supabase Backend</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <p className="text-xs text-slate-300">
            Enter your project API credentials from your{' '}
            <a
              href="https://supabase.com/dashboard"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-400 underline font-semibold"
            >
              Supabase Dashboard &rarr; Project Settings &rarr; API
            </a>
            . Credentials are saved securely in your browser session.
          </p>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-200 text-xs">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-amber-400" />
              Project URL
            </label>
            <input
              type="url"
              required
              placeholder="https://xyzproject.supabase.co"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-[#090D1A] border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-amber-400" />
              Anon Public API Key
            </label>
            <input
              type="text"
              required
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
              value={key}
              onChange={(e) => setKey(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-[#090D1A] border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-xs font-mono"
            />
          </div>

          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[44px] rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Save & Connect</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
