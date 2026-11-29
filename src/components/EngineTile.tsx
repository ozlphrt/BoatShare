'use client';

import React from 'react';
import { Gauge, Calendar, Target } from 'lucide-react';
import { formatTurkishDate, StatusColorInfo } from '@/lib/calculations';
import { VerticalGauge } from './VerticalGauge';

interface EngineTileProps {
  currentHours: number | null;
  readingDate: string | null;
  targetHours: number | null;
  targetJobName?: string | null;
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
  return (
    <div className="w-full rounded-2xl bg-[#0F172E] border border-slate-800 p-4 sm:p-5 shadow-lg shadow-black/30 flex flex-col justify-between relative overflow-hidden">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <div className="p-1.5 rounded-lg bg-indigo-950/60 text-indigo-400 border border-indigo-800/50">
            <Gauge className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Engine Hours
          </span>
        </div>

        {currentHours === null ? (
          <div className="py-2 text-slate-400 text-sm">
            <p className="font-medium text-slate-300">No reading logged.</p>
            <p className="text-xs text-slate-400 mt-0.5">Log departure check-in to start meter.</p>
          </div>
        ) : (
          <div className="flex items-center justify-between mt-1">
            <div className="flex-1 pr-2">
              <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-baseline gap-1">
                <span>{currentHours.toFixed(1)}</span>
                <span className="text-sm font-semibold text-slate-400">hrs</span>
              </div>

              <div className="mt-1 flex items-center text-[11px] text-slate-400 gap-1">
                <Calendar className="w-3 h-3 text-slate-500" />
                <span>{formatTurkishDate(readingDate)}</span>
              </div>
            </div>

            {targetHours !== null && gaugePercent !== null && (
              <VerticalGauge
                percent={gaugePercent}
                colorHex={gaugeColor.hex}
                label="Engine Service Progress"
                heightClass="h-16 sm:h-20"
              />
            )}
          </div>
        )}
      </div>

      {/* Target display below */}
      {targetHours !== null ? (
        <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-1.5 truncate">
            <Target className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="truncate">{targetJobName || 'Next target'}:</span>
          </div>
          <span className="font-semibold text-slate-200 shrink-0 ml-1">
            {targetHours.toFixed(1)} h
          </span>
        </div>
      ) : (
        <div className="mt-3 pt-2.5 border-t border-slate-800/80 text-[11px] text-slate-400">
          No hour-based schedule target
        </div>
      )}
    </div>
  );
}
