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
  return (
    <button
      type="button"
      onClick={onClick}
      className="rocker-button w-full min-h-[58px] py-3 px-4 rounded-xl bg-gradient-to-b from-[#18254A] to-[#0E172E] border border-[#2A3B66] text-slate-100 flex items-center justify-between group cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-500/50"
      aria-label={`${label}. Status: ${ledTextLabel}`}
    >
      <div className="flex items-center space-x-2.5">
        {icon && <span className="text-amber-400/90 group-hover:text-amber-300 transition-colors">{icon}</span>}
        <div className="text-left">
          <div className="text-base sm:text-lg font-bold tracking-tight text-white group-hover:text-amber-200 transition-colors leading-tight">
            {label}
          </div>
          {sublabel && (
            <div className="text-[11px] sm:text-xs text-slate-400 font-medium leading-none mt-0.5">
              {sublabel}
            </div>
          )}
        </div>
      </div>

      {/* Rocker LED Indicator Strip */}
      <div className="flex flex-col items-end space-y-1 ml-2 shrink-0">
        <div className="flex items-center gap-1.5 bg-[#080D1C] px-2 py-1 rounded-md border border-slate-700/50">
          <span
            className={`w-2.5 h-2.5 rounded-full ${ledGlowClass}`}
            style={{ backgroundColor: ledColorHex }}
            aria-hidden="true"
          />
          <span className="sr-only">{ledTextLabel}</span>
          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold select-none">
            {ledTextLabel.includes('Optimal') ? 'OK' : 
             ledTextLabel.includes('Notice') ? 'CHK' : 
             ledTextLabel.includes('Overdue') ? 'DUE' : 
             ledTextLabel.includes('Due') ? 'DUE' : 'SYS'}
          </span>
        </div>
      </div>
    </button>
  );
}
