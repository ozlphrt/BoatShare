'use client';

import React from 'react';

interface GaugeDialProps {
  percent: number; // 0 to 100
  colorHex: string;
  size?: number;
  strokeWidth?: number;
  centerText?: string;
  centerSubtext?: string;
  label?: string;
}

export function GaugeDial({
  percent,
  colorHex,
  size = 68,
  strokeWidth = 6,
  centerText,
  centerSubtext,
  label,
}: GaugeDialProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      aria-label={label ? `${label}: ${clamped}%` : `${clamped}%`}
    >
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#1f2838"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        {/* Active Colored Arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colorHex}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      {/* Center text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none pointer-events-none">
        <span className="text-xs sm:text-sm font-bold text-slate-100 font-mono leading-none">
          {centerText ?? `${clamped}%`}
        </span>
        {centerSubtext && (
          <span className="text-[10px] text-slate-400 leading-none mt-0.5">
            {centerSubtext}
          </span>
        )}
      </div>
    </div>
  );
}
