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
  const displayHours = currentHours !== null ? currentHours.toFixed(1) : '—';
  const remainingHours = targetHours !== null && currentHours !== null ? Math.max(0, targetHours - currentHours) : null;

  return (
    <div className="w-full rounded-2xl bg-[#151b26] border border-[#232d3d] p-4 sm:p-5 shadow-lg relative overflow-hidden">
      <div className="flex items-center justify-between">
        {/* Left side: Engine info */}
        <div className="flex flex-col justify-center min-w-0 pr-4">
          <div className="flex items-center gap-2 mb-1.5">
            <div className="p-1 rounded-md bg-[#1c2433] text-indigo-400 border border-slate-700/50">
              <Gauge className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Engine Hours
            </span>
          </div>

          <div className="text-xs text-slate-400 font-medium">
            Log: <span className="text-slate-200 font-semibold">{readingDate ? formatTurkishDate(readingDate) : 'Standby'}</span>
            {targetJobName && (
              <span className="text-slate-400 ml-2">
                · {targetJobName}: <strong className="text-slate-200">{targetHours !== null ? `${targetHours.toFixed(0)}h` : '—'}</strong>
                {remainingHours !== null && <span className="text-emerald-400 ml-1">({remainingHours.toFixed(0)}h left)</span>}
              </span>
            )}
          </div>
        </div>

        {/* Right side: Large number with HOURS under it */}
        <div className="shrink-0 flex flex-col items-end justify-center">
          <span className="text-4xl sm:text-5xl font-black text-white tracking-tight leading-none">
            {displayHours}
          </span>
          <span className="text-[11px] font-bold uppercase text-slate-400 tracking-wider mt-1 text-right">
            HOURS
          </span>
        </div>
      </div>

      {/* Subtle service progress track along the bottom */}
      {gaugePercent !== null && (
        <div className="w-full h-1 bg-[#0a0e16] rounded-full mt-3 overflow-hidden">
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
