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
      className="w-full h-[50px] px-4 rounded-xl bg-gradient-to-r from-[#b8762e] to-[#a36522] hover:from-[#a86a26] hover:to-[#91581b] active:scale-[0.98] text-[#0d121c] font-black shadow-md transition-all flex items-center justify-between text-left group cursor-pointer border border-amber-500/50 select-none relative overflow-hidden"
      aria-label={`${label}. Status: ${statusLabel}`}
    >
      {/* Label: Crisp, punchy typography */}
      <span className="text-base sm:text-lg font-black tracking-tight leading-none text-[#0d121c]">
        {label}
      </span>

      {/* Slim Vertical Status Light Bar */}
      <div className="shrink-0 flex items-center pl-2">
        <div className="w-2 h-7 rounded-full bg-black/35 p-0.5 flex flex-col justify-center items-center shadow-inner">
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
