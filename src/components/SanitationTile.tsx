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
        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-950/60 text-rose-300 border border-rose-800/60">
          Due
        </span>
      );
    }
    if (tankStatus === 'soon' || (daysLeft !== null && daysLeft <= 4)) {
      return (
        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-950/60 text-amber-300 border border-amber-800/60">
          Soon
        </span>
      );
    }
    return (
      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-950/60 text-emerald-300 border border-emerald-800/60">
        OK
      </span>
    );
  };

  return (
    <div className="w-full rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] p-4 sm:p-5 pb-5 sm:pb-6 shadow-xl shadow-black/20 dark:shadow-black/40 flex items-center justify-between relative overflow-hidden transition-colors duration-200">
      {/* Left side: Prominent title and subtext */}
      <div className="flex flex-col justify-center min-w-0 pr-4">
        <div className="flex items-center gap-2.5 mb-1.5">
          <div className="p-1.5 rounded-lg bg-black/10 dark:bg-white/5 text-[var(--foreground)] border border-[var(--card-border)] shrink-0">
            <Waves className="w-4 h-4" />
          </div>
          <span className="text-sm sm:text-base font-extrabold uppercase tracking-wider text-[var(--foreground)]">
            Sanitation Tank
          </span>
          {getStatusBadge()}
        </div>

        <div className="text-xs sm:text-sm text-[var(--text-muted)] font-medium mt-0.5 pl-0.5">
          Last pump-out: <span className="font-semibold text-[var(--foreground)]">{lastPumpoutDate ? formatTurkishDate(lastPumpoutDate) : 'None logged'}</span>
        </div>
      </div>

      {/* Right side: Large number with days left under it */}
      <div className="shrink-0 flex flex-col items-end justify-center pl-2">
        <span
          className="text-5xl sm:text-6xl font-black tracking-tighter leading-none transition-colors"
          style={{ color: color.hex }}
        >
          {displayDays}
        </span>
        <span className="text-[11px] sm:text-xs font-bold uppercase text-[var(--text-muted)] tracking-wider mt-1 text-right">
          days left
        </span>
      </div>

      {/* Full-Bleed Waterline Underglow with Full Spectrum (Dimmed vs Lit) */}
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
          aria-label={`Sanitation tank cycle: ${percent}%`}
        />

        {/* Ambient neon underglow projected from the lit section */}
        <div
          className="absolute inset-y-0 left-0 transition-all duration-700 ease-out pointer-events-none"
          style={{
            width: `${percent}%`,
            boxShadow: `0 -2px 10px ${color.hex}90, 0 2px 12px ${color.hex}70`,
          }}
        />

        {/* Luminous indicator cursor at the current cycle level */}
        {percent > 0 && percent < 100 && (
          <div
            className="absolute top-0 bottom-0 w-1 transition-all duration-700 ease-out z-10"
            style={{
              left: `calc(${percent}% - 2px)`,
              backgroundColor: '#ffffff',
              boxShadow: `0 0 8px 1px ${color.hex}, 0 0 16px 2px ${color.hex}`,
            }}
          />
        )}
      </div>
    </div>
  );
}
