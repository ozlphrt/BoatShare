'use client';

import React from 'react';
import { Waves } from 'lucide-react';
import { formatTurkishDate, StatusColorInfo } from '@/lib/calculations';
import { GaugeDial } from './GaugeDial';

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
        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-950/60 text-rose-300 border border-rose-800/60">
          Due
        </span>
      );
    }
    if (tankStatus === 'soon' || (daysLeft !== null && daysLeft <= 4)) {
      return (
        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-950/60 text-amber-300 border border-amber-800/60">
          Soon
        </span>
      );
    }
    return (
      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-950/60 text-emerald-300 border border-emerald-800/60">
        OK
      </span>
    );
  };

  return (
    <div className="w-full rounded-2xl bg-[#151b26] border border-[#232d3d] p-5 shadow-lg relative">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-[#1c2433] text-blue-400 border border-slate-700/50">
            <Waves className="w-4 h-4" />
          </div>
          <span className="text-sm font-semibold text-slate-200">
            Sanitation Tank
          </span>
        </div>
        {getStatusBadge()}
      </div>

      <div className="flex items-center justify-between mt-1">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span
              className="text-3xl sm:text-4xl font-extrabold tracking-tight"
              style={{ color: color.hex }}
            >
              {displayDays}
            </span>
            <span className="text-base font-semibold text-slate-400">
              days left
            </span>
          </div>

          <div className="text-xs text-slate-400 mt-2">
            Last: <span className="text-slate-300 font-medium">{lastPumpoutDate ? formatTurkishDate(lastPumpoutDate) : 'None logged'}</span>
          </div>
        </div>

        <GaugeDial
          percent={percent}
          colorHex={color.hex}
          size={64}
          strokeWidth={6}
          centerText={`${displayDays}d`}
          label="Sanitation countdown"
        />
      </div>
    </div>
  );
}
