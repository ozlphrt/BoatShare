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
      className="rocker-button w-full min-h-[58px] py-3 px-4 rounded-xl bg-gradient-to-b from-[#1e2736] to-[#131a24] border border-[#2c394c] text-slate-100 flex items-center justify-between group cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#c4863e]/40"
      aria-label={`${label}. Status: ${ledTextLabel}`}
    >
      <div className="flex items-center space-x-2.5">
        {icon && <span className="text-[#c4863e] group-hover:text-[#d9984e] transition-colors">{icon}</span>}
        <div className="text-left">
          <div className="text-base sm:text-lg font-bold tracking-tight text-white group-hover:text-amber-100 transition-colors leading-tight">
            {label}
          </div>
          {sublabel && (
            <div className="text-xs text-slate-400 font-medium leading-none mt-1">
              {sublabel}
            </div>
          )}
        </div>
      </div>

      {/* Rocker LED Indicator Strip */}
      <div className="flex flex-col items-end space-y-1 ml-2 shrink-0">
        <div className="flex items-center gap-1.5 bg-[#0a0f17] px-2 py-1 rounded-md border border-[#232d3d]">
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
