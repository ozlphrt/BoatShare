'use client';

import React from 'react';
import { Waves } from 'lucide-react';
import { formatTurkishDate, StatusColorInfo } from '@/lib/calculations';

interface SanitationTileProps {
  lastPumpoutDate: string | null;
  tankStatus: 'ok' | 'soon' | 'needed' | null;
  daysLeft: number | null;
  statusText: string;
  color: StatusColorInfo;
}

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function createArcSector(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  startDeg: number,
  endDeg: number
) {
  const p1 = polarToCartesian(cx, cy, rOuter, startDeg);
  const p2 = polarToCartesian(cx, cy, rOuter, endDeg);
  const p3 = polarToCartesian(cx, cy, rInner, endDeg);
  const p4 = polarToCartesian(cx, cy, rInner, startDeg);

  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 0 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

export function SanitationTile({
  lastPumpoutDate,
  daysLeft,
  color,
}: SanitationTileProps) {
  const displayDays = daysLeft !== null ? daysLeft : 20;
  const percent = Math.max(0, Math.min(100, Math.round((displayDays / 20) * 100)));

  const totalSegments = 20;
  const litSegments = Math.round((percent / 100) * totalSegments);
  const cx = 90;
  const cy = 86;
  const rInner = 64;
  const rOuter = 77;
  const startAngle = 135;
  const sweepDeg = 270;
  const slotDeg = sweepDeg / totalSegments;
  const gapDeg = 2.4;

  const statusCssColor = `var(--status-${color.level}, ${color.hex})`;

  return (
    <div className="w-full h-full rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] shadow-xl p-3 sm:p-3.5 flex flex-col items-center justify-between transition-colors duration-200">
      <div className="relative w-full max-w-[162px] mx-auto">
        <svg
          viewBox="0 0 180 156"
          className="w-full h-auto block overflow-visible"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Sanitation tank: ${displayDays} days left`}
        >
          {/* Inner subtle ring */}
          <path
            d={`M ${polarToCartesian(cx, cy, 59, startAngle).x.toFixed(2)} ${polarToCartesian(cx, cy, 59, startAngle).y.toFixed(2)} A 59 59 0 1 1 ${polarToCartesian(cx, cy, 59, startAngle + sweepDeg).x.toFixed(2)} ${polarToCartesian(cx, cy, 59, startAngle + sweepDeg).y.toFixed(2)}`}
            fill="none"
            stroke="currentColor"
            className="text-black/10 dark:text-white/10"
            strokeWidth="1"
          />

          {/* Segmented Ring */}
          {Array.from({ length: totalSegments }).map((_, idx) => {
            const segStart = startAngle + idx * slotDeg + gapDeg / 2;
            const segEnd = startAngle + (idx + 1) * slotDeg - gapDeg / 2;
            const isLit = idx < litSegments;
            return (
              <path
                key={idx}
                d={createArcSector(cx, cy, rInner, rOuter, segStart, segEnd)}
                fill={isLit ? statusCssColor : 'currentColor'}
                className={
                  isLit
                    ? 'transition-all duration-500'
                    : 'text-slate-900/10 dark:text-white/10 transition-all duration-500'
                }
              />
            );
          })}
        </svg>

        {/* Center Readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-2 text-center pointer-events-none">
          <Waves
            className="w-4 h-4 sm:w-5 sm:h-5 mb-0.5 transition-colors"
            style={{ color: statusCssColor }}
          />
          <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[var(--text-muted)]">
            Tank
          </span>
          <span
            className="text-3xl sm:text-4xl font-black tracking-tight leading-none mt-0.5 transition-colors"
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
