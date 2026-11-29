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
    <div className="w-full rounded-2xl bg-[#151b26] border border-[#232d3d] p-4 sm:p-5 shadow-lg relative overflow-hidden">
      <div className="flex items-center justify-between">
        {/* Left side: Fuel info */}
        <div className="flex flex-col justify-center min-w-0 pr-4">
          <div className="flex items-center gap-2 mb-1.5">
            <div className="p-1 rounded-md bg-[#1c2433] text-emerald-400 border border-slate-700/50">
              <Fuel className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Fuel Left
            </span>
          </div>

          <div className="text-xs text-slate-400 font-medium">
            Tank level: <strong className="text-slate-200">{litersLeft !== null ? `${percent}%` : 'Standby'}</strong>
            <span className="text-slate-500 ml-2">· Capacity: {FUEL_CAPACITY_LITERS} L</span>
          </div>
        </div>

        {/* Right side: Large number with LITERS under it */}
        <div className="shrink-0 flex flex-col items-end justify-center">
          <span
            className="text-4xl sm:text-5xl font-black tracking-tight leading-none"
            style={{ color: color.hex }}
          >
            {displayLiters}
          </span>
          <span className="text-[11px] font-bold uppercase text-slate-400 tracking-wider mt-1 text-right">
            LITERS
          </span>
        </div>
      </div>

      {/* Subtle fuel level track along the bottom */}
      <div className="w-full h-1 bg-[#0a0e16] rounded-full mt-3 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{
            width: `${percent}%`,
            backgroundColor: color.hex,
            boxShadow: `0 0 6px ${color.hex}60`,
          }}
        />
      </div>
    </div>
  );
}
