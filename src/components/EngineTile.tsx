'use client';

import React from 'react';
import { Gauge } from 'lucide-react';
import { formatTurkishDate, StatusColorInfo } from '@/lib/calculations';

interface EngineTileProps {
  currentHours: number | null;
  readingDate: string | null;
  targetHours: number | null;
  targetJobName: string | null;
  gaugePercent: number | null;
  gaugeColor: StatusColorInfo;
}

export function EngineTile({
  currentHours,
  readingDate,
  targetHours,
  targetJobName,
  gaugePercent,
  gaugeColor,
}: EngineTileProps) {
  const percent = gaugePercent !== null ? gaugePercent : 0;
  const displayHours = currentHours !== null ? Math.round(currentHours) : '—';
  const remainingHours = targetHours !== null && currentHours !== null ? Math.max(0, targetHours - currentHours) : null;

  return (
    <div className="w-full rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] p-4 sm:p-5 shadow-xl shadow-black/30 relative overflow-hidden transition-colors duration-200">
      <div className="flex items-center justify-between">
        {/* Left side: Engine info */}
        <div className="flex flex-col justify-center min-w-0 pr-4">
          <div className="flex items-center gap-2.5 mb-1.5">
            <div className="p-1.5 rounded-lg bg-black/15 dark:bg-white/5 text-slate-300 border border-slate-700/40 shrink-0">
              <Gauge className="w-4 h-4" />
            </div>
            <span className="text-sm sm:text-base font-extrabold uppercase tracking-wider text-[var(--foreground)]">
              Engine Hours
            </span>
          </div>

          <div className="text-xs sm:text-sm text-[var(--text-muted)] font-medium mt-0.5 pl-0.5">
            Log: <span className="text-[var(--foreground)] font-semibold">{readingDate ? formatTurkishDate(readingDate) : 'Standby'}</span>
            {targetJobName && (
              <span className="text-[var(--text-muted)] ml-2">
                · {targetJobName}: <strong className="text-[var(--foreground)]">{targetHours !== null ? `${targetHours.toFixed(0)}h` : '—'}</strong>
                {remainingHours !== null && <span className="text-emerald-400 ml-1">({remainingHours.toFixed(0)}h left)</span>}
              </span>
            )}
          </div>
        </div>

        {/* Right side: Large number with HOURS under it */}
        <div className="shrink-0 flex flex-col items-end justify-center pl-2">
          <span className="text-5xl sm:text-6xl font-black text-[var(--foreground)] tracking-tighter leading-none">
            {displayHours}
          </span>
          <span className="text-[11px] sm:text-xs font-bold uppercase text-[var(--text-muted)] tracking-wider mt-1 text-right">
            HOURS
          </span>
        </div>
      </div>

      {/* Subtle service progress track along the bottom */}
      {gaugePercent !== null && (
        <div className="w-full h-1 bg-black/25 dark:bg-black/50 rounded-full mt-3 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{
              width: `${percent}%`,
              backgroundColor: gaugeColor.hex,
              boxShadow: `0 0 6px ${gaugeColor.hex}60`,
            }}
          />
        </div>
      )}
    </div>
  );
}
