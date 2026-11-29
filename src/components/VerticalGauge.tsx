'use client';

import React from 'react';

interface VerticalGaugeProps {
  percent: number; // 0 to 100
  colorHex: string;
  label?: string;
  heightClass?: string;
}

export function VerticalGauge({
  percent,
  colorHex,
  label,
  heightClass = 'h-24',
}: VerticalGaugeProps) {
  const clampedPercent = Math.max(0, Math.min(100, Math.round(percent)));

  return (
    <div className="flex flex-col items-center justify-end shrink-0" aria-label={label ? `${label}: ${clampedPercent}%` : `${clampedPercent}%`}>
      <div className={`w-3.5 sm:w-4 ${heightClass} vertical-gauge-track rounded-full p-0.5 flex flex-col justify-end relative overflow-hidden`}>
        {/* Fill bar */}
        <div
          className="w-full rounded-full transition-all duration-500 ease-out shadow-sm"
          style={{
            height: `${clampedPercent}%`,
            backgroundColor: colorHex,
            boxShadow: `0 0 6px ${colorHex}80`,
          }}
        />
        {/* Subtle graduation marks */}
        <div className="absolute inset-0 flex flex-col justify-between py-1 pointer-events-none opacity-20">
          <div className="w-full h-px bg-white" />
          <div className="w-full h-px bg-white" />
          <div className="w-full h-px bg-white" />
          <div className="w-full h-px bg-white" />
        </div>
      </div>
      <span className="text-[10px] font-mono text-slate-400 mt-1 font-semibold">
        {clampedPercent}%
      </span>
    </div>
  );
}
