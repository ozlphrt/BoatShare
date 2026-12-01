'use client';

import React from 'react';
import { Waves } from 'lucide-react';
import { formatTurkishDate, StatusColorInfo, StatusColorLevel } from '@/lib/calculations';
import { useGaugeSweep } from '@/lib/useGaugeSweep';
import { PanelScrews } from './PanelScrews';

interface SanitationTileProps {
  lastPumpoutDate: string | null;
  tankStatus: 'ok' | 'soon' | 'needed' | null;
  daysLeft: number | null;
  statusText: string;
  color: StatusColorInfo;
  intervalDays?: number;
  ready?: boolean;
}

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: Number((cx + radius * Math.cos(rad)).toFixed(2)),
    y: Number((cy + radius * Math.sin(rad)).toFixed(2)),
  };
}

function createArcPath(cx: number, cy: number, radius: number, startDeg: number, endDeg: number) {
  const start = polarToCartesian(cx, cy, radius, startDeg);
  const end = polarToCartesian(cx, cy, radius, endDeg);
  const largeArc = endDeg - startDeg <= 180 ? '0' : '1';
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

const TANK_GRADIENTS: Record<StatusColorLevel, { start: string; mid: string; end: string }> = {
  green: { start: '#047857', mid: '#10b981', end: '#5eead4' },
  yellow: { start: '#b45309', mid: '#f59e0b', end: '#fde047' },
  orange: { start: '#c2410c', mid: '#f97316', end: '#fdba74' },
  red: { start: '#991b1b', mid: '#ef4444', end: '#fca5a5' },
  deep_red: { start: '#7f1d1d', mid: '#dc2626', end: '#f87171' },
};

export function SanitationTile({
  lastPumpoutDate,
  daysLeft,
  color,
  intervalDays = 20,
  ready = true,
}: SanitationTileProps) {
  const safeInterval = intervalDays > 0 ? intervalDays : 20;
  const displayDays = daysLeft !== null ? daysLeft : '—';
  const percent = daysLeft !== null ? Math.max(0, Math.min(100, Math.round((daysLeft / safeInterval) * 100))) : 0;
  const sweptPercent = useGaugeSweep(percent, daysLeft !== null, ready);

  const cx = 90;
  const cy = 86;
  const radius = 70;
  const startAngle = 135;
  const sweepDeg = 270;
  const endAngle = startAngle + sweepDeg;
  const activeSweep = (sweptPercent / 100) * sweepDeg;
  const activeEndAngle = startAngle + activeSweep;

  const grad = TANK_GRADIENTS[color.level] ?? TANK_GRADIENTS.green;
  const statusCssColor =
    daysLeft !== null ? `var(--status-${color.level}, ${color.hex})` : 'var(--text-muted)';

  return (
    <div className="helm-panel w-full h-full rounded-2xl relative overflow-hidden p-3 sm:p-3.5 flex flex-col items-center justify-between transition-colors duration-200">
      <PanelScrews />
      <div className="relative w-full max-w-[164px] mx-auto">
        <svg
          viewBox="0 0 180 158"
          className="w-full h-auto block overflow-visible"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Sanitation tank: ${displayDays} days left`}
        >
          <defs>
            <radialGradient id="tank-dial-dish" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#090d11" stopOpacity="0.85" />
              <stop offset="80%" stopColor="#0e1319" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#06080b" stopOpacity="0.9" />
            </radialGradient>

            <linearGradient id="tank-arc-grad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={grad.start} />
              <stop offset="55%" stopColor={grad.mid} />
              <stop offset="100%" stopColor={grad.end} />
            </linearGradient>

            <filter id="tank-glow" x="-15%" y="-15%" width="130%" height="130%">
              <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor={grad.mid} floodOpacity="0.4" />
            </filter>
          </defs>

          {/* Recessed Dial Well */}
          <circle
            cx={cx}
            cy={cy}
            r={62}
            className="fill-[#eef3f8] dark:fill-[url(#tank-dial-dish)]"
          />

          {/* Recessed Track Arc */}
          <path
            d={createArcPath(cx, cy, radius, startAngle, endAngle)}
            fill="none"
            stroke="currentColor"
            className="text-slate-900/12 dark:text-[#232b34]"
            strokeWidth="12"
            strokeLinecap="butt"
          />

          {/* Inner Metallic Rim */}
          <path
            d={createArcPath(cx, cy, 60, startAngle, endAngle)}
            fill="none"
            stroke="currentColor"
            className="text-slate-900/15 dark:text-white/12"
            strokeWidth="1"
          />

          {/* Lit Gradient Arc */}
          {sweptPercent > 0.5 && (
            <path
              d={createArcPath(cx, cy, radius, startAngle, activeEndAngle)}
              fill="none"
              stroke="url(#tank-arc-grad)"
              strokeWidth="12"
              strokeLinecap="butt"
              filter="url(#tank-glow)"
            />
          )}

          {/* Subtle Radial Segment Notches over the arc */}
          {Array.from({ length: 19 }).map((_, idx) => {
            const angle = startAngle + (idx + 1) * (sweepDeg / 20);
            const p1 = polarToCartesian(cx, cy, radius - 6.5, angle);
            const p2 = polarToCartesian(cx, cy, radius + 6.5, angle);
            return (
              <line
                key={idx}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke="currentColor"
                className="text-white/60 dark:text-[#12161c]/85"
                strokeWidth="1.4"
              />
            );
          })}
        </svg>

        {/* Center Readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-2 text-center pointer-events-none">
          <Waves
            className="w-4 h-4 sm:w-5 sm:h-5 mb-0.5 transition-colors drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)]"
            style={{ color: statusCssColor }}
          />
          <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[var(--text-muted)]">
            Tank
          </span>
          <span
            className="text-3xl sm:text-4xl font-black tracking-tight leading-none mt-0.5 transition-colors drop-shadow-[0_2px_4px_rgba(0,0,0,0.35)]"
            style={{ color: statusCssColor }}
          >
            {displayDays}
          </span>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--foreground)]/80 mt-1">
            Days Left
          </span>
        </div>
      </div>

      {/* Footer Info */}
      <div className="text-center mt-1 leading-tight">
        <span className="block text-[11px] font-medium text-[var(--text-muted)]">
          Last pump-out:
        </span>
        <span className="block text-xs font-extrabold text-[var(--foreground)] mt-0.5">
          {lastPumpoutDate ? formatTurkishDate(lastPumpoutDate) : 'None logged'}
        </span>
      </div>
    </div>
  );
}
