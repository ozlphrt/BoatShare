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
      className="w-full h-[52px] px-4 rounded-xl bg-gradient-to-r from-[#c58434] to-[#ad6f23] hover:from-[#d18e3a] hover:to-[#b77727] active:scale-[0.98] border border-amber-300/40 shadow-lg shadow-black/25 flex items-center justify-between text-left transition-all group select-none relative overflow-hidden cursor-pointer"
      aria-label={`${label}. Status: ${statusLabel}`}
    >
      {/* Label: High-contrast, punchy dark typography */}
      <span className="text-base sm:text-lg font-black text-[#0b1019] tracking-tight leading-none drop-shadow-[0_1px_0_rgba(255,255,255,0.2)]">
        {label}
      </span>

      {/* Precision micro-neon indicator slot */}
      <div className="shrink-0 pl-2">
        <div className="w-2 h-7 rounded-full bg-[#0b1019]/35 p-[1px] flex flex-col justify-center items-center shadow-inner border border-black/15">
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
