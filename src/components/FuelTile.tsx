'use client';

import React from 'react';
import { Fuel } from 'lucide-react';
import { StatusColorInfo, FUEL_CAPACITY_LITERS } from '@/lib/calculations';
import { GaugeDial } from './GaugeDial';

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
    <div className="w-full rounded-2xl bg-[#151b26] border border-[#232d3d] p-5 shadow-lg flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div className="p-1.5 rounded-lg bg-[#1c2433] text-emerald-400 border border-slate-700/50">
            <Fuel className="w-4 h-4" />
          </div>
          <span className="text-sm font-semibold text-slate-200">
            Fuel Left
          </span>
        </div>

        <div className="flex items-center justify-between mt-1">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span
                className="text-3xl sm:text-4xl font-extrabold tracking-tight"
                style={{ color: color.hex }}
              >
                {displayLiters}
              </span>
              <span className="text-base font-semibold text-slate-400">
                L
              </span>
            </div>

            <div className="text-xs text-slate-400 mt-2">
              Level: <span className="text-slate-300 font-medium">{litersLeft !== null ? `${percent}%` : 'Standby'}</span>
            </div>
          </div>

          <GaugeDial
            percent={percent}
            colorHex={color.hex}
            size={64}
            strokeWidth={6}
            centerText={litersLeft !== null ? `${percent}%` : '—'}
            label="Fuel tank level"
          />
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-[#232d3d] flex items-center justify-between text-xs text-slate-400">
        <span>Capacity:</span>
        <span className="font-semibold text-slate-200">{FUEL_CAPACITY_LITERS} L</span>
      </div>
    </div>
  );
}
