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
    <div className="w-full rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] shadow-xl shadow-slate-900/10 dark:shadow-black/50 relative overflow-hidden transition-colors duration-200">
      <div className="flex items-stretch justify-between min-h-[96px]">
        {/* Left side: Engine info */}
        <div className="flex-1 flex flex-col justify-center min-w-0 p-4 sm:p-5 pr-3 pb-5 sm:pb-6">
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
                  <span className="ml-1 font-semibold" style={{ color: `var(--status-${gaugeColor.level}, ${gaugeColor.hex})` }}>
                    ({remainingHours.toFixed(0)}h left)
                  </span>
                )}
              </span>
            )}
          </div>
        </div>

        {/* Right side: Large number over a slightly different shade with shadow */}
        <div className="shrink-0 flex flex-col items-end justify-center px-4 sm:px-6 py-3.5 pb-5 sm:pb-6 bg-black/5 dark:bg-black/25 border-l border-[var(--card-border)] min-w-[115px] sm:min-w-[135px] shadow-[inset_2px_0_6px_rgba(0,0,0,0.06)] dark:shadow-[inset_2px_0_8px_rgba(0,0,0,0.35)] transition-colors">
          <span className="text-5xl sm:text-6xl font-black text-[var(--foreground)] tracking-tighter leading-none transition-colors drop-shadow-[0_2px_4px_rgba(0,0,0,0.18)] dark:drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]">
            {displayHours}
          </span>
          <span className="text-[11px] sm:text-xs font-black uppercase text-[var(--text-muted)] tracking-wider mt-1 text-right">
            HOURS
          </span>
        </div>
      </div>

      {/* Full-Bleed Waterline Underglow: Micro Vertical Bars with Full Spectrum (Dimmed vs Lit) */}
      {gaugePercent !== null && (
        <div className="absolute bottom-0 left-0 right-0 h-2.5 bg-black/35 dark:bg-black/60 overflow-hidden">
          {/* Repeating micro-bar mask container */}
          <div
            className="absolute inset-0"
            style={{
              WebkitMaskImage:
                'repeating-linear-gradient(to right, black 0px, black 3px, transparent 3px, transparent 5px)',
              maskImage:
                'repeating-linear-gradient(to right, black 0px, black 3px, transparent 3px, transparent 5px)',
            }}
          >
            {/* Dimmed full spectrum background micro-bars */}
            <div
              className="absolute inset-0 opacity-20 dark:opacity-30"
              style={{
                background:
                  'linear-gradient(to right, #991b1b 0%, #dc2626 20%, #ea580c 40%, #eab308 60%, #10b981 80%, #059669 100%)',
              }}
            />

            {/* Lit active spectrum micro-bars up to percent% */}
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
          </div>

          {/* Ambient neon underglow projected from the lit section */}
          <div
            className="absolute inset-y-0 left-0 transition-all duration-700 ease-out pointer-events-none"
            style={{
              width: `${percent}%`,
              boxShadow: `0 -2px 10px ${gaugeColor.hex}90, 0 2px 12px ${gaugeColor.hex}70`,
            }}
          />

          {/* Pointer Tick: Inverted triangle needle cursor */}
          {percent > 0 && percent < 100 && (
            <div
              className="absolute -top-2 bottom-0 flex flex-col items-center pointer-events-none z-20 transition-all duration-700 ease-out"
              style={{ left: `calc(${percent}% - 4px)` }}
            >
              {/* Downward triangle pointer head */}
              <div
                className="w-2.5 h-2 bg-white transition-colors"
                style={{
                  clipPath: 'polygon(0% 0%, 100% 0%, 50% 100%)',
                  filter: `drop-shadow(0 0 4px ${gaugeColor.hex})`,
                }}
              />
              {/* Vertical needle slit */}
              <div
                className="w-0.5 flex-1 bg-white"
                style={{
                  boxShadow: `0 0 6px 1px ${gaugeColor.hex}`,
                }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
