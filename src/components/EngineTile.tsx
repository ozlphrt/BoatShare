'use client';

import React from 'react';
import { Gauge } from 'lucide-react';
import { formatTurkishDate, StatusColorInfo } from '@/lib/calculations';
import { VerticalGauge } from './VerticalGauge';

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
    <div className="w-full rounded-2xl bg-[#151b26] border border-[#232d3d] p-4 sm:p-5 shadow-lg flex items-stretch justify-between relative overflow-hidden">
      {/* Left side: Minimal text with large bold font */}
      <div className="flex flex-col justify-between flex-1 min-w-0 pr-3">
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <div className="p-1 rounded-md bg-[#1c2433] text-indigo-400 border border-slate-700/50">
              <Gauge className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Engine Hours
            </span>
          </div>

          {/* Large Hero Metric */}
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-3xl sm:text-4xl font-black text-white tracking-tight leading-none">
              {displayHours}
            </span>
            <span className="text-xs font-bold uppercase text-slate-400">
              hrs
            </span>
          </div>

          <div className="text-[11px] text-slate-400 mt-2 font-medium">
            {readingDate ? `Log: ${formatTurkishDate(readingDate)}` : 'Standby'}
          </div>
        </div>

        {/* Target Info */}
        <div className="mt-3 pt-2 border-t border-[#232d3d]/80 text-[11px] text-slate-400 truncate">
          <span className="text-slate-500">{targetJobName || 'Next'}: </span>
          <span className="font-bold text-slate-200">
            {targetHours !== null ? `${targetHours.toFixed(0)}h` : '—'}
          </span>
        </div>
      </div>

      {/* Right side: Vertical Progress Bar */}
      <div className="shrink-0 flex items-center pl-1">
        <VerticalGauge
          percent={percent}
          colorHex={gaugeColor.hex}
          label="Engine service progress"
          heightClass="h-20 sm:h-22"
        />
      </div>
    </div>
  );
}
