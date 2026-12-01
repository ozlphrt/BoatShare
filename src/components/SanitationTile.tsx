'use client';

import React from 'react';
import { Waves } from 'lucide-react';
import { formatTurkishDate, StatusColorInfo } from '@/lib/calculations';

interface SanitationTileProps {
  lastPumpoutDate: string | null;
  tankStatus: 'ok' | 'soon' | 'needed' | null;
  daysLeft: number | null;
  statusText: string;
  color: StatusColorInfo;
}

export function SanitationTile({
  lastPumpoutDate,
  tankStatus,
  daysLeft,
  color,
}: SanitationTileProps) {
  const displayDays = daysLeft !== null ? daysLeft : 20;
  const percent = Math.max(0, Math.min(100, Math.round(((daysLeft !== null ? daysLeft : 20) / 20) * 100)));

  const getStatusBadge = () => {
    if (tankStatus === 'needed' || (daysLeft !== null && daysLeft <= 0)) {
      return (
        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800/60">
          Due
        </span>
      );
    }
    if (tankStatus === 'soon' || (daysLeft !== null && daysLeft <= 4)) {
      return (
        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800/60">
          Soon
        </span>
      );
    }
    return (
      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800/60">
        OK
      </span>
    );
  };

  return (
    <div className="w-full rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] shadow-xl relative overflow-hidden transition-colors duration-200">
      <div className="flex items-stretch justify-between min-h-[96px]">
        {/* Left side: Prominent title and subtext */}
        <div className="flex-1 flex flex-col justify-center min-w-0 p-4 sm:p-5 pr-3 pb-5 sm:pb-6">
          <div className="flex items-center gap-2.5 mb-1.5">
            <div
              className="p-1.5 rounded-lg bg-black/10 dark:bg-white/5 border border-[var(--card-border)] shrink-0 transition-colors"
              style={{ color: `var(--status-${color.level}, ${color.hex})` }}
            >
              <Waves className="w-4 h-4" />
            </div>
            <span className="text-base sm:text-lg font-black uppercase tracking-wide text-[var(--foreground)]">
              Sanitation Tank
            </span>
            {getStatusBadge()}
          </div>

          <div className="text-sm sm:text-[15px] leading-snug text-[var(--text-muted)] font-medium mt-0.5 pl-0.5">
            Last pump-out: <span className="font-semibold text-[var(--foreground)]">{lastPumpoutDate ? formatTurkishDate(lastPumpoutDate) : 'None logged'}</span>
          </div>
        </div>

        {/* Right side: Large number over a slightly different shade */}
        <div className="shrink-0 flex flex-col items-end justify-center px-4 sm:px-6 py-3.5 pb-5 sm:pb-6 bg-black/5 dark:bg-black/25 border-l border-[var(--card-border)] min-w-[115px] sm:min-w-[135px] shadow-[inset_1px_0_3px_rgba(0,0,0,0.05)] dark:shadow-[inset_1px_0_4px_rgba(0,0,0,0.3)] transition-colors">
          <span
            className="text-5xl sm:text-6xl font-black tracking-tighter leading-none transition-colors"
            style={{ color: `var(--status-${color.level}, ${color.hex})` }}
          >
            {displayDays}
          </span>
          <span className="text-[11px] sm:text-xs font-black uppercase text-[var(--text-muted)] tracking-wider mt-1 text-right">
            days left
          </span>
        </div>
      </div>

      {/* Full-Bleed Waterline Underglow: Micro Vertical Bars with Full Spectrum (Dimmed vs Lit) */}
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
            aria-label={`Sanitation tank cycle: ${percent}%`}
          />
        </div>

        {/* Ambient neon underglow projected from the lit section */}
        <div
          className="absolute inset-y-0 left-0 transition-all duration-700 ease-out pointer-events-none"
          style={{
            width: `${percent}%`,
            boxShadow: `0 -2px 10px ${color.hex}90, 0 2px 12px ${color.hex}70`,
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
                filter: `drop-shadow(0 0 4px ${color.hex})`,
              }}
            />
            {/* Vertical needle slit */}
            <div
              className="w-0.5 flex-1 bg-white"
              style={{
                boxShadow: `0 0 6px 1px ${color.hex}`,
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
