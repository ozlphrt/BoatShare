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

  const getStatusBadge = () => {
    if (tankStatus === 'needed' || (daysLeft !== null && daysLeft <= 0)) {
      return (
        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-950/60 text-rose-300 border border-rose-800/60">
          Due
        </span>
      );
    }
    if (tankStatus === 'soon' || (daysLeft !== null && daysLeft <= 4)) {
      return (
        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-950/60 text-amber-300 border border-amber-800/60">
          Soon
        </span>
      );
    }
    return (
      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-950/60 text-emerald-300 border border-emerald-800/60">
        OK
      </span>
    );
  };

  return (
    <div className="w-full rounded-2xl bg-[#151b26] border border-[#232d3d] p-4 sm:p-5 shadow-lg flex items-center justify-between relative">
      {/* Left side: Sanitation info and subtext */}
      <div className="flex flex-col justify-center min-w-0 pr-4">
        <div className="flex items-center gap-2 mb-1.5">
          <div className="p-1 rounded-md bg-[#1c2433] text-blue-400 border border-slate-700/50">
            <Waves className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Sanitation Tank
          </span>
          {getStatusBadge()}
        </div>

        <div className="text-xs text-slate-400 font-medium mt-0.5">
          Last pump-out: <span className="font-semibold text-slate-200">{lastPumpoutDate ? formatTurkishDate(lastPumpoutDate) : 'None logged'}</span>
        </div>
      </div>

      {/* Right side: Large number with days left under it */}
      <div className="shrink-0 flex flex-col items-end justify-center">
        <span
          className="text-4xl sm:text-5xl font-black tracking-tight leading-none"
          style={{ color: color.hex }}
        >
          {displayDays}
        </span>
        <span className="text-[11px] font-bold uppercase text-slate-400 tracking-wider mt-1 text-right">
          days left
        </span>
      </div>
    </div>
  );
}
