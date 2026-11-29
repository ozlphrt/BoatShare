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
  sublabel,
  ledColorHex,
  ledGlowClass,
  ledTextLabel,
  onClick,
  icon,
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

  const getStatusText = () => {
    if (isDue) return 'DUE';
    if (isNear) return 'NEAR';
    return 'OK';
  };

  const getDisplayColor = () => {
    if (isDue) return '#EF4444';
    if (isNear) return '#F59E0B';
    return '#10B981';
  };

  const displayColor = getDisplayColor();

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full min-h-[86px] p-3.5 sm:p-4 rounded-2xl bg-[#b87c3a] hover:bg-[#a66f33] active:bg-[#96632c] text-[#0d121c] shadow-md transition-all flex items-center justify-between text-left group cursor-pointer active:scale-[0.98] border border-amber-700/40 relative overflow-hidden"
      aria-label={`${label}. Indicator: ${getStatusText()} - ${ledTextLabel}`}
    >
      {/* Left: Icon and Labels */}
      <div className="flex items-center gap-3 min-w-0 pr-2">
        <div className="w-10 h-10 rounded-xl bg-black/15 flex items-center justify-center text-[#0d121c] shrink-0">
          {icon}
        </div>
        <div className="min-w-0">
          <div className="text-lg sm:text-xl font-black text-[#0d121c] tracking-tight leading-tight">
            {label}
          </div>
          {sublabel && (
            <div className="text-xs text-[#0d121c]/80 font-bold mt-0.5 truncate">
              {sublabel}
            </div>
          )}
        </div>
      </div>

      {/* Right: Vertical Indicator Light Dock */}
      <div className="shrink-0 w-11 py-2 px-1 rounded-xl bg-black/20 border border-black/15 flex flex-col items-center justify-center gap-1.5 self-stretch shadow-inner">
        {/* Illuminated Jewel LED */}
        <div className="relative flex items-center justify-center w-3.5 h-3.5">
          {/* Soft pulsing halo */}
          <span
            className={`absolute w-3.5 h-3.5 rounded-full opacity-70 ${isDue ? 'animate-ping' : ''}`}
            style={{ backgroundColor: displayColor }}
          />
          {/* Glowing core lens */}
          <span
            className="relative w-2.5 h-2.5 rounded-full"
            style={{
              backgroundColor: displayColor,
              boxShadow: `0 0 8px 1.5px ${displayColor}`,
            }}
            aria-hidden="true"
          />
        </div>

        {/* Vertical Status Label */}
        <span className="text-[10px] font-black font-mono tracking-wider text-[#0d121c] uppercase text-center leading-none">
          {getStatusText()}
        </span>
      </div>
    </button>
  );
}
