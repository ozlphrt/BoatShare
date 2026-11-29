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
      className="w-full min-h-[72px] sm:min-h-[76px] px-5 py-4 rounded-2xl bg-[#b8762e] hover:bg-[#a66824] active:bg-[#91581b] text-[#0d121c] shadow-lg transition-all flex items-center justify-between text-left group cursor-pointer active:scale-[0.98] border border-amber-600/40 select-none"
      aria-label={`${label}. Status: ${statusLabel}`}
    >
      {/* Only the label: large, bold, clean */}
      <span className="text-xl sm:text-2xl font-black text-[#0d121c] tracking-tight leading-none">
        {label}
      </span>

      {/* Vertical Status Light Bar */}
      <div className="shrink-0 flex items-center pl-3">
        <div className="w-2.5 h-11 sm:h-12 rounded-full bg-black/25 p-0.5 flex flex-col justify-center items-center shadow-inner">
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
