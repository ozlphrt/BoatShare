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
      className="w-full h-[56px] px-3.5 sm:px-4.5 rounded-2xl bg-gradient-to-r from-[#d48b32] to-[#b87322] hover:from-[#e0973a] hover:to-[#c67e27] active:scale-[0.98] border border-amber-300/60 shadow-lg flex items-center justify-between text-left transition-all group select-none relative overflow-hidden cursor-pointer"
      aria-label={`${label}. Status: ${statusLabel}`}
    >
      {/* Label: High-visibility marine bold uppercase typography */}
      <span className="text-[15px] sm:text-xl font-black text-[#05080e] tracking-wide uppercase leading-none whitespace-nowrap drop-shadow-[0_1px_0_rgba(255,255,255,0.4)]">
        {label}
      </span>

      {/* Precision micro-neon indicator slot */}
      <div className="shrink-0 pl-2">
        <div className="w-2.5 h-8 rounded-full bg-black/45 p-[1.5px] flex flex-col justify-center items-center shadow-inner border border-black/25">
          <div
            className={`w-full h-full rounded-full transition-all duration-300 ${
              isDue ? 'animate-pulse' : ''
            }`}
            style={{
              backgroundColor: statusColor,
              boxShadow: `0 0 10px 2px ${statusColor}`,
            }}
          />
        </div>
      </div>
    </button>
  );
}
