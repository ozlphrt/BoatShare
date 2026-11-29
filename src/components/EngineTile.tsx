'use client';

import React from 'react';
import { Gauge } from 'lucide-react';
import { formatTurkishDate, StatusColorInfo } from '@/lib/calculations';
import { GaugeDial } from './GaugeDial';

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

  return (
    <div className="w-full rounded-2xl bg-[#151b26] border border-[#232d3d] p-5 shadow-lg flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div className="p-1.5 rounded-lg bg-[#1c2433] text-indigo-400 border border-slate-700/50">
            <Gauge className="w-4 h-4" />
          </div>
          <span className="text-sm font-semibold text-slate-200">
            Engine Hours
          </span>
        </div>

        <div className="flex items-center justify-between mt-1">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                {displayHours}
              </span>
              <span className="text-base font-semibold text-slate-400">
                hrs
              </span>
            </div>

            <div className="text-xs text-slate-400 mt-2">
              {readingDate ? (
                <>Log: <span className="text-slate-300 font-medium">{formatTurkishDate(readingDate)}</span></>
              ) : (
                <span className="text-slate-400">Standby</span>
              )}
            </div>
          </div>

          <GaugeDial
            percent={percent}
            colorHex={gaugeColor.hex}
            size={64}
            strokeWidth={6}
            centerText={gaugePercent !== null ? `${gaugePercent}%` : '0%'}
            label="Engine service progress"
          />
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-[#232d3d] flex items-center justify-between text-xs text-slate-400">
        <span className="truncate">{targetJobName || 'Next target'}:</span>
        <span className="font-semibold text-slate-200 shrink-0 ml-1">
          {targetHours !== null ? `${targetHours.toFixed(0)}h` : '—'}
        </span>
      </div>
    </div>
  );
}
