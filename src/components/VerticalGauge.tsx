'use client';

import React from 'react';

interface VerticalGaugeProps {
  percent: number; // 0 to 100
  colorHex: string;
  label?: string;
  heightClass?: string;
  valueText?: string;
  showNotches?: boolean;
}

export function VerticalGauge({
  percent,
  colorHex,
  label,
  heightClass = 'h-24',
  valueText,
  showNotches = true,
}: VerticalGaugeProps) {
  const clampedPercent = Math.max(0, Math.min(100, Math.round(percent)));
  const displayValue = valueText !== undefined ? valueText : `${clampedPercent}%`;

  return (
    <div
      className="flex flex-col items-center justify-center shrink-0 select-none py-1"
      aria-label={label ? `${label}: ${displayValue}` : displayValue}
    >
      {/* Gauge track */}
      <div
        className={`w-3.5 sm:w-4 ${heightClass} bg-[#0a0e16] border border-[#232d3d] rounded-full p-0.5 flex flex-col justify-end relative overflow-hidden shadow-inner`}
      >
        {/* Fill bar */}
        <div
          className="w-full rounded-full transition-all duration-700 ease-out shadow-sm"
          style={{
            height: `${clampedPercent}%`,
            backgroundColor: colorHex,
            boxShadow: `0 0 8px 1px ${colorHex}80`,
          }}
        />

        {/* Graduation tick notches */}
        {showNotches && (
          <div className="absolute inset-0 flex flex-col justify-between py-1.5 px-0.5 pointer-events-none opacity-25">
            <div className="w-full h-px bg-white" />
            <div className="w-full h-px bg-white" />
            <div className="w-full h-px bg-white" />
            <div className="w-full h-px bg-white" />
          </div>
        )}
      </div>

      {/* Value label under the bar */}
      <span className="text-[10px] font-mono font-bold text-slate-300 mt-1.5 leading-none">
        {displayValue}
      </span>
    </div>
  );
}
