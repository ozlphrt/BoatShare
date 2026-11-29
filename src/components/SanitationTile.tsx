'use client';

import React from 'react';
import { Waves } from 'lucide-react';
import { formatTurkishDate, StatusColorInfo } from '@/lib/calculations';
import { VerticalGauge } from './VerticalGauge';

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
  // 20-day interval percentage (remaining days / 20)
  const percent = daysLeft !== null 
    ? Math.max(0, Math.min(100, Math.round((daysLeft / 20) * 100))) 
    : 100;

  const displayDays = daysLeft !== null ? daysLeft : 20;

  const getStatusBadge = () => {
    if (tankStatus === 'needed' || (daysLeft !== null && daysLeft <= 0)) {
      return (
        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-950/60 text-rose-300 border border-rose-800/60">
          Due
        </span>
      );
    }
    if (tankStatus === 'soon' || (daysLeft !== null && daysLeft <= 4)) {
      return (
        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-950/60 text-amber-300 border border-amber-800/60">
          Soon
        </span>
      );
    }
    return (
      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-950/60 text-emerald-300 border border-emerald-800/60">
        OK
      </span>
    );
  };

  return (
    <div className="w-full rounded-2xl bg-[#151b26] border border-[#232d3d] p-4 sm:p-5 shadow-lg flex items-stretch justify-between relative overflow-hidden">
      {/* Left side: Hero Typography */}
      <div className="flex flex-col justify-between flex-1 min-w-0 pr-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <div className="p-1 rounded-md bg-[#1c2433] text-blue-400 border border-slate-700/50">
                <Waves className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Sanitation Tank
              </span>
            </div>
            {getStatusBadge()}
          </div>

          {/* Large Hero Metric */}
          <div className="flex items-baseline gap-1.5 mt-1">
            <span
              className="text-4xl sm:text-5xl font-black tracking-tight leading-none"
              style={{ color: color.hex }}
            >
              {displayDays}
            </span>
            <span className="text-sm font-bold uppercase text-slate-400 tracking-wider">
              days left
            </span>
          </div>
        </div>

        <div className="text-[11px] text-slate-400 mt-3 pt-2 border-t border-[#232d3d]/80 font-medium">
          Last pump-out: <span className="font-bold text-slate-300">{lastPumpoutDate ? formatTurkishDate(lastPumpoutDate) : 'None logged'}</span>
        </div>
      </div>

      {/* Right side: Vertical Progress Bar */}
      <div className="shrink-0 flex items-center pl-2">
        <VerticalGauge
          percent={percent}
          colorHex={color.hex}
          label="Sanitation countdown"
          valueText={`${displayDays}d`}
          heightClass="h-22 sm:h-24"
        />
      </div>
    </div>
  );
}
