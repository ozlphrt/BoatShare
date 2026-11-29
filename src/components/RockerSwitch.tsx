'use client';

import React from 'react';

interface RockerSwitchProps {
  label: string;
  sublabel?: string;
  ledColorHex: string;
  ledGlowClass: string;
  ledTextLabel: string;
  onClick: () => void;
  icon?: React.ReactNode;
}

export function RockerSwitch({
  label,
  ledColorHex,
  ledTextLabel,
  onClick,
}: RockerSwitchProps) {
  const isDue =
    ledTextLabel.toLowerCase().includes('overdue') ||
    ledTextLabel.toLowerCase().includes('due') ||
    ledColorHex === '#F65C66' ||
    ledColorHex === '#C5324B' ||
    ledColorHex === '#EF4444';

  const isNear =
    ledTextLabel.toLowerCase().includes('notice') ||
    ledTextLabel.toLowerCase().includes('soon') ||
    ledTextLabel.toLowerCase().includes('standby') ||
    ledColorHex === '#F4CF4F' ||
    ledColorHex === '#FF9B54' ||
    ledColorHex === '#FFB020' ||
    ledColorHex === '#F59E0B';

  const statusColor = isDue ? '#EF4444' : isNear ? '#F59E0B' : '#10B981';
  const statusLabel = isDue ? 'DUE' : isNear ? 'NEAR' : 'OK';

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full h-[50px] px-4 rounded-xl bg-[#141822] hover:bg-[#1a202e] active:scale-[0.98] border border-[#2b3345] hover:border-[#3d4760] shadow-md flex items-center justify-between text-left transition-all group select-none relative overflow-hidden cursor-pointer"
      aria-label={`${label}. Status: ${statusLabel}`}
    >
      {/* Label: Crisp white typography with high contrast */}
      <span className="text-base font-extrabold text-white tracking-tight leading-none group-hover:text-amber-200 transition-colors">
        {label}
      </span>

      {/* Precision micro-neon indicator bar */}
      <div className="shrink-0 pl-2">
        <div className="w-1.5 h-6 rounded-full bg-black/60 p-[1px] flex flex-col justify-center items-center shadow-inner">
          <div
            className={`w-full h-full rounded-full transition-all duration-300 ${
              isDue ? 'animate-pulse' : ''
            }`}
            style={{
              backgroundColor: statusColor,
              boxShadow: `0 0 8px 1.5px ${statusColor}`,
            }}
          />
        </div>
      </div>
    </button>
  );
}
