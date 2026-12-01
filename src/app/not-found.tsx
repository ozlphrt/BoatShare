'use client';

import { useEffect } from 'react';
import { Anchor } from 'lucide-react';

export default function NotFound() {
  useEffect(() => {
    const path = window.location.pathname;
    if (!path.startsWith('/BoatShare')) {
      window.location.replace('/BoatShare' + path + window.location.search);
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#080E1E] text-slate-100 flex flex-col items-center justify-center p-4">
      <div className="w-12 h-12 rounded-xl bg-[#111A33] border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4 shadow-lg">
        <Anchor className="w-6 h-6 animate-pulse" />
      </div>
      <h2 className="text-xl font-bold text-white">BoatShare Log</h2>
      <p className="text-xs text-slate-400 mt-1">Returning to dashboard...</p>
      <a
        href="/BoatShare/"
        className="mt-4 px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs"
      >
        Open Dashboard
      </a>
    </div>
  );
}
