'use client';

import React from 'react';
import { ChevronRight, RefreshCw } from 'lucide-react';

interface RockerSwitchProps {
  label: string;
  sublabel?: string;
  ledColorHex: string;
  ledGlowClass: string;
  ledTextLabel: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
  icon?: React.ReactNode;
}

export function RockerSwitch({
  label,
  ledColorHex,
  ledTextLabel,
  onClick,
  variant = 'primary',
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

  const statusLabel = isDue ? 'DUE' : isNear ? 'NEAR' : 'OK';

  if (variant === 'secondary') {
    return (
      <button
        type="button"
        onClick={onClick}
        className="helm-btn-slate w-full h-[50px] px-4 rounded-xl active:scale-[0.98] flex items-center justify-center gap-2.5 transition-all select-none cursor-pointer relative overflow-hidden"
        aria-label={`${label}. Status: ${statusLabel}`}
      >
        <span className="text-[15px] sm:text-base font-black text-[var(--foreground)] tracking-wider uppercase leading-none whitespace-nowrap">
          {label}
        </span>
        <RefreshCw className="w-4 h-4 text-[var(--foreground)] opacity-85 stroke-[2.5] shrink-0" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="helm-btn-gold w-full h-[50px] px-4 rounded-xl active:scale-[0.98] flex items-center justify-center gap-2 transition-all select-none cursor-pointer relative overflow-hidden"
      aria-label={`${label}. Status: ${statusLabel}`}
    >
      <span className="text-[15px] sm:text-base font-black text-[#090d14] tracking-wider uppercase leading-none whitespace-nowrap drop-shadow-[0_1px_0_rgba(255,255,255,0.45)]">
        {label}
      </span>
      <ChevronRight className="w-4 h-4 text-[#090d14] stroke-[3] shrink-0" />
    </button>
  );
}
