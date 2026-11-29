'use client';

import React from 'react';
import { Fuel } from 'lucide-react';
import { StatusColorInfo, FUEL_CAPACITY_LITERS } from '@/lib/calculations';

interface FuelTileProps {
  litersLeft: number | null;
  readingDate: string | null;
  percent: number;
  color: StatusColorInfo;
}

export function FuelTile({
  litersLeft,
  percent,
  color,
}: FuelTileProps) {
  const displayLiters = litersLeft !== null ? Math.round(litersLeft) : '—';

  return (
    <div className="w-full rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] p-4 sm:p-5 pb-5 sm:pb-6 shadow-xl shadow-black/20 dark:shadow-black/40 relative overflow-hidden transition-colors duration-200">
      <div className="flex items-center justify-between">
        {/* Left side: Fuel info */}
        <div className="flex flex-col justify-center min-w-0 pr-4">
          <div className="flex items-center gap-2.5 mb-1.5">
            <div
              className="p-1.5 rounded-lg bg-black/10 dark:bg-white/5 border border-[var(--card-border)] shrink-0 transition-colors"
              style={{ color: color.hex }}
            >
              <Fuel className="w-4 h-4" />
            </div>
            <span className="text-sm sm:text-base font-extrabold uppercase tracking-wider text-[var(--foreground)]">
              Fuel Left
            </span>
          </div>

          <div className="text-xs sm:text-sm text-[var(--text-muted)] font-medium mt-0.5 pl-0.5">
            Tank level: <strong className="text-[var(--foreground)]">{litersLeft !== null ? `${percent}%` : 'Standby'}</strong>
            <span className="text-[var(--text-muted)] ml-2">· Cap: {FUEL_CAPACITY_LITERS} L</span>
          </div>
        </div>

        {/* Right side: Large number with LITERS under it */}
        <div className="shrink-0 flex flex-col items-end justify-center pl-2">
          <span
            className="text-5xl sm:text-6xl font-black tracking-tighter leading-none transition-colors"
            style={{ color: color.hex }}
          >
            {displayLiters}
          </span>
          <span className="text-[11px] sm:text-xs font-bold uppercase text-[var(--text-muted)] tracking-wider mt-1 text-right">
            LITERS
          </span>
        </div>
      </div>

      {/* Full-Bleed Waterline Underglow (Edge-to-Edge) */}
      <div className="absolute bottom-0 left-0 right-0 h-1.5 sm:h-2 bg-black/20 dark:bg-black/60 overflow-hidden">
        <div
          className="h-full rounded-r-full transition-all duration-700 ease-out"
          style={{
            width: `${percent}%`,
            backgroundColor: color.hex,
            boxShadow: `0 -2px 10px ${color.hex}90, 0 2px 12px ${color.hex}70`,
          }}
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Fuel level: ${percent}%`}
        />
      </div>
    </div>
  );
}
