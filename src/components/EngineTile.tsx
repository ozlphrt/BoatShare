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
    <div className="w-full rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] p-4 sm:p-5 pb-5 sm:pb-6 shadow-xl shadow-black/20 dark:shadow-black/40 relative overflow-hidden transition-colors duration-200">
      <div className="flex items-center justify-between">
        {/* Left side: Engine info */}
        <div className="flex flex-col justify-center min-w-0 pr-4">
          <div className="flex items-center gap-2.5 mb-1.5">
            <div className="p-1.5 rounded-lg bg-black/10 dark:bg-white/5 text-[var(--foreground)] border border-[var(--card-border)] shrink-0">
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
                {remainingHours !== null && (
                  <span className="ml-1 font-semibold" style={{ color: gaugeColor.hex }}>
                    ({remainingHours.toFixed(0)}h left)
                  </span>
                )}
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

      {/* Full-Bleed Waterline Underglow with Full Spectrum (Dimmed vs Lit) */}
      {gaugePercent !== null && (
        <div className="absolute bottom-0 left-0 right-0 h-2 bg-black/40 dark:bg-black/70 overflow-hidden">
          {/* Dimmed full spectrum background track */}
          <div
            className="absolute inset-0 opacity-20 dark:opacity-30"
            style={{
              background:
                'linear-gradient(to right, #991b1b 0%, #dc2626 20%, #ea580c 40%, #eab308 60%, #10b981 80%, #059669 100%)',
            }}
          />

          {/* Lit active spectrum up to percent% */}
          <div
            className="absolute inset-0 transition-all duration-700 ease-out"
            style={{
              background:
                'linear-gradient(to right, #991b1b 0%, #dc2626 20%, #ea580c 40%, #eab308 60%, #10b981 80%, #059669 100%)',
              clipPath: `inset(0 calc(100% - ${percent}%) 0 0)`,
            }}
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Engine service interval: ${percent}%`}
          />

          {/* Ambient neon underglow projected from the lit section */}
          <div
            className="absolute inset-y-0 left-0 transition-all duration-700 ease-out pointer-events-none"
            style={{
              width: `${percent}%`,
              boxShadow: `0 -2px 10px ${gaugeColor.hex}90, 0 2px 12px ${gaugeColor.hex}70`,
            }}
          />

          {/* Luminous indicator cursor at the current interval reading */}
          {percent > 0 && percent < 100 && (
            <div
              className="absolute top-0 bottom-0 w-1 transition-all duration-700 ease-out z-10"
              style={{
                left: `calc(${percent}% - 2px)`,
                backgroundColor: '#ffffff',
                boxShadow: `0 0 8px 1px ${gaugeColor.hex}, 0 0 16px 2px ${gaugeColor.hex}`,
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
