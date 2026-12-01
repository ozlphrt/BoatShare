'use client';

import React from 'react';
import { Wrench } from 'lucide-react';
import { StatusColorInfo } from '@/lib/calculations';

interface ServiceTileProps {
  currentHours: number | null;
  targetHours: number | null;
  targetJobName: string | null;
  gaugePercent: number | null;
  gaugeColor: StatusColorInfo;
  onClick?: () => void;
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

export function ServiceTile({
  currentHours,
  targetHours,
  targetJobName,
  gaugePercent,
  gaugeColor,
  onClick,
}: ServiceTileProps) {
  const remainingHours =
    targetHours !== null && currentHours !== null
      ? Math.max(0, Math.round(targetHours - currentHours))
      : null;

  const percent = gaugePercent !== null ? Math.max(0, Math.min(100, gaugePercent)) : 0;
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

  const statusCssColor =
    targetJobName !== null
      ? `var(--status-${gaugeColor.level}, ${gaugeColor.hex})`
      : 'var(--text-muted)';

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full h-full rounded-2xl bg-[var(--surface-card)] hover:bg-[var(--surface-card-hover)] border border-[var(--card-border)] shadow-xl p-3 sm:p-3.5 flex flex-col items-center justify-between transition-colors duration-200 cursor-pointer text-center"
    >
      <div className="relative w-full max-w-[162px] mx-auto">
        <svg
          viewBox="0 0 180 156"
          className="w-full h-auto block overflow-visible"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={
            remainingHours !== null
              ? `Service: ${remainingHours} hours to ${targetJobName}`
              : 'No active hour-based service schedule'
          }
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
            const isLit = targetJobName !== null && idx < litSegments;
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
          <Wrench className="w-4 h-4 sm:w-5 sm:h-5 mb-0.5 text-[var(--text-muted)]" />
          <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[var(--text-muted)]">
            Service
          </span>
          <div className="flex items-baseline justify-center gap-0.5 mt-0.5 leading-none">
            <span
              className="text-3xl sm:text-4xl font-black tracking-tight transition-colors"
              style={{ color: statusCssColor }}
            >
              {remainingHours !== null ? remainingHours : '—'}
            </span>
            {remainingHours !== null && (
              <span
                className="text-lg sm:text-xl font-black transition-colors"
                style={{ color: statusCssColor }}
              >
                h
              </span>
            )}
          </div>
          <span className="text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider text-[var(--foreground)]/80 mt-1 truncate max-w-[108px]">
            {targetJobName ? `To ${targetJobName}` : 'No Schedule'}
          </span>
        </div>
      </div>

      {/* Footer Info */}
      <div className="text-center mt-1 leading-tight">
        <span className="block text-[11px] font-medium text-[var(--text-muted)]">
          {targetHours !== null ? 'Target meter' : 'Status'}
        </span>
        <span className="block text-xs font-extrabold text-[var(--foreground)] mt-0.5">
          {targetHours !== null ? `at ${Math.round(targetHours)}h` : 'Add in Maintenance'}
        </span>
      </div>
    </button>
  );
}
