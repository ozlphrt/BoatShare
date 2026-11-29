'use client';

import React from 'react';
import { Waves, Calendar, AlertTriangle } from 'lucide-react';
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
  statusText,
  color,
}: SanitationTileProps) {
  const getTankStatusBadge = () => {
    if (tankStatus === 'needed') {
      return (
        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#F65C66]/20 text-[#F65C66] border border-[#F65C66]/40 flex items-center gap-1">
          <AlertTriangle className="w-3 h-3" /> Pump-out needed
        </span>
      );
    }
    if (tankStatus === 'soon') {
      return (
        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#FF9B54]/20 text-[#FF9B54] border border-[#FF9B54]/40 flex items-center gap-1">
          <AlertTriangle className="w-3 h-3" /> Pump-out soon
        </span>
      );
    }
    return (
      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#11875D]/20 text-[#11875D] border border-[#11875D]/40">
        Tank OK
      </span>
    );
  };

  return (
    <div className="w-full rounded-2xl bg-[#0F172E] border border-slate-800 p-4 sm:p-5 shadow-lg shadow-black/30 relative overflow-hidden">
      {/* Decorative subtle background icon */}
      <div className="absolute top-3 right-3 text-slate-800/40 pointer-events-none">
        <Waves className="w-12 h-12 stroke-[1.2]" />
      </div>

      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-blue-950/60 text-blue-400 border border-blue-800/50">
            <Waves className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Sanitation Tank
          </span>
        </div>
        {lastPumpoutDate && getTankStatusBadge()}
      </div>

      {!lastPumpoutDate ? (
        <div className="py-3 text-slate-400 text-sm">
          <p className="font-medium text-slate-300">No pump-out recorded yet.</p>
          <p className="text-xs text-slate-400 mt-0.5">Use Update &rarr; Pump-out to record initial service.</p>
        </div>
      ) : (
        <div className="mt-1">
          {/* Large prominent countdown - NO DIAL */}
          <div className="flex items-baseline gap-2">
            <span
              className="text-3xl sm:text-4xl font-extrabold tracking-tight"
              style={{ color: color.hex }}
            >
              {statusText}
            </span>
          </div>

          <div className="mt-2.5 flex items-center text-xs text-slate-400 gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            <span>Last pump-out:</span>
            <span className="font-semibold text-slate-200">
              {formatTurkishDate(lastPumpoutDate)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
