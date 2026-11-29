'use client';

import React from 'react';
import { Fuel, Calendar } from 'lucide-react';
import { formatTurkishDate, StatusColorInfo, FUEL_CAPACITY_LITERS } from '@/lib/calculations';
import { VerticalGauge } from './VerticalGauge';

interface FuelTileProps {
  litersLeft: number | null;
  readingDate: string | null;
  percent: number;
  color: StatusColorInfo;
}

export function FuelTile({
  litersLeft,
  readingDate,
  percent,
  color,
}: FuelTileProps) {
  return (
    <div className="w-full rounded-2xl bg-[#0F172E] border border-slate-800 p-4 sm:p-5 shadow-lg shadow-black/30 flex flex-col justify-between relative overflow-hidden">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <div className="p-1.5 rounded-lg bg-emerald-950/60 text-emerald-400 border border-emerald-800/50">
            <Fuel className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Fuel Left
          </span>
        </div>

        {litersLeft === null ? (
          <div className="py-2 text-slate-400 text-sm">
            <p className="font-medium text-slate-300">No fuel reading.</p>
            <p className="text-xs text-slate-400 mt-0.5">Log check-in or refill to record.</p>
          </div>
        ) : (
          <div className="flex items-center justify-between mt-1">
            <div className="flex-1 pr-2">
              <div
                className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-baseline gap-1"
                style={{ color: color.hex }}
              >
                <span>{litersLeft.toFixed(1)}</span>
                <span className="text-sm font-semibold text-slate-400">L</span>
              </div>

              <div className="mt-1 flex items-center text-[11px] text-slate-400 gap-1">
                <Calendar className="w-3 h-3 text-slate-500" />
                <span>{formatTurkishDate(readingDate)}</span>
              </div>
            </div>

            <VerticalGauge
              percent={percent}
              colorHex={color.hex}
              label="Fuel Tank Gauge"
              heightClass="h-16 sm:h-20"
            />
          </div>
        )}
      </div>

      <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
        <span>Capacity:</span>
        <span className="font-semibold text-slate-200">{FUEL_CAPACITY_LITERS} L</span>
      </div>
    </div>
  );
}
