'use client';

import React from 'react';
import { Fuel } from 'lucide-react';
import { StatusColorInfo, FUEL_CAPACITY_LITERS } from '@/lib/calculations';
import { VerticalGauge } from './VerticalGauge';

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
    <div className="w-full rounded-2xl bg-[#151b26] border border-[#232d3d] p-4 sm:p-5 shadow-lg flex items-stretch justify-between relative overflow-hidden">
      {/* Left side: Minimal text with large bold font */}
      <div className="flex flex-col justify-between flex-1 min-w-0 pr-3">
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <div className="p-1 rounded-md bg-[#1c2433] text-emerald-400 border border-slate-700/50">
              <Fuel className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Fuel Left
            </span>
          </div>

          {/* Large Hero Metric */}
          <div className="flex items-baseline gap-1 mt-1">
            <span
              className="text-3xl sm:text-4xl font-black tracking-tight leading-none"
              style={{ color: color.hex }}
            >
              {displayLiters}
            </span>
            <span className="text-xs font-bold uppercase text-slate-400">
              L
            </span>
          </div>

          <div className="text-[11px] text-slate-400 mt-2 font-medium">
            Tank: <span className="font-bold text-slate-300">{litersLeft !== null ? `${percent}%` : 'Standby'}</span>
          </div>
        </div>

        {/* Capacity Info */}
        <div className="mt-3 pt-2 border-t border-[#232d3d]/80 text-[11px] text-slate-400">
          <span className="text-slate-500">Cap: </span>
          <span className="font-bold text-slate-200">{FUEL_CAPACITY_LITERS} L</span>
        </div>
      </div>

      {/* Right side: Vertical Progress Bar */}
      <div className="shrink-0 flex items-center pl-1">
        <VerticalGauge
          percent={percent}
          colorHex={color.hex}
          label="Fuel level"
          heightClass="h-20 sm:h-22"
        />
      </div>
    </div>
  );
}
