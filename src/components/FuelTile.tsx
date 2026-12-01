'use client';

import React from 'react';
import { Fuel } from 'lucide-react';
import { StatusColorInfo, FUEL_CAPACITY_LITERS } from '@/lib/calculations';

interface FuelTileProps {
  litersLeft: number | null;
  readingDate: string | null;
  percent: number;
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

function CornerScrew({ className }: { className: string }) {
  return (
    <div
      className={`absolute ${className} w-2.5 h-2.5 rounded-full bg-black/15 dark:bg-white/10 border border-black/20 dark:border-white/15 shadow-inner flex items-center justify-center pointer-events-none`}
      aria-hidden="true"
    >
      <div className="w-1.5 h-[1px] bg-black/30 dark:bg-white/25 rotate-45" />
    </div>
  );
}

export function FuelTile({
  litersLeft,
  percent,
  color,
}: FuelTileProps) {
  const displayLiters = litersLeft !== null ? Math.round(litersLeft) : '—';
  const clampedPercent = litersLeft !== null ? Math.max(0, Math.min(100, percent)) : 0;

  const totalSegments = 24;
  const litSegments = Math.round((clampedPercent / 100) * totalSegments);
  const cx = 160;
  const cy = 152;
  const rInner = 104;
  const rOuter = 124;
  const slotDeg = 180 / totalSegments; // 7.5 deg per slot
  const gapDeg = 1.8;

  const statusCssColor = `var(--status-${color.level}, ${color.hex})`;

  return (
    <div className="w-full rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] shadow-xl relative overflow-hidden px-4 pt-3 pb-4 transition-colors duration-200">
      {/* 4 Marine Bezel Corner Screws */}
      <CornerScrew className="top-2.5 left-2.5" />
      <CornerScrew className="top-2.5 right-2.5" />
      <CornerScrew className="bottom-2.5 left-2.5" />
      <CornerScrew className="bottom-2.5 right-2.5" />

      <div className="relative w-full max-w-[310px] mx-auto">
        <svg
          viewBox="0 0 320 170"
          className="w-full h-auto block overflow-visible"
          role="progressbar"
          aria-valuenow={clampedPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Fuel left: ${displayLiters} liters`}
        >
          {/* Outer bezel rim */}
          <path
            d={`M ${cx - 131} ${cy} A 131 131 0 0 1 ${cx + 131} ${cy}`}
            fill="none"
            stroke="currentColor"
            className="text-black/15 dark:text-white/15"
            strokeWidth="1.5"
          />

          {/* Inner bezel rim */}
          <path
            d={`M ${cx - 98} ${cy} A 98 98 0 0 1 ${cx + 98} ${cy}`}
            fill="none"
            stroke="currentColor"
            className="text-black/10 dark:text-white/10"
            strokeWidth="1"
          />

          {/* Segmented Arc Bars */}
          {Array.from({ length: totalSegments }).map((_, idx) => {
            const startDeg = -180 + idx * slotDeg + gapDeg / 2;
            const endDeg = -180 + (idx + 1) * slotDeg - gapDeg / 2;
            const isLit = idx < litSegments;
            return (
              <path
                key={idx}
                d={createArcSector(cx, cy, rInner, rOuter, startDeg, endDeg)}
                fill={isLit ? statusCssColor : 'currentColor'}
                className={
                  isLit
                    ? 'transition-all duration-500'
                    : 'text-slate-900/10 dark:text-white/10 transition-all duration-500'
                }
              />
            );
          })}

          {/* Inner Radial Tick Marks */}
          {Array.from({ length: 13 }).map((_, idx) => {
            const angleDeg = -180 + idx * 15;
            const pOuter = polarToCartesian(cx, cy, 93, angleDeg);
            const pInner = polarToCartesian(cx, cy, idx % 3 === 0 ? 85 : 88, angleDeg);
            return (
              <line
                key={idx}
                x1={pOuter.x}
                y1={pOuter.y}
                x2={pInner.x}
                y2={pInner.y}
                stroke="currentColor"
                className="text-slate-900/25 dark:text-white/25"
                strokeWidth={idx % 3 === 0 ? '1.5' : '1'}
                strokeLinecap="round"
              />
            );
          })}
        </svg>

        {/* Center Readout Overlay */}
        <div className="absolute inset-x-0 bottom-1.5 flex flex-col items-center justify-end text-center pointer-events-none">
          <Fuel
            className="w-5 h-5 mb-0.5 transition-colors"
            style={{ color: statusCssColor }}
          />
          <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Fuel
          </span>
          <div className="flex items-baseline gap-1 mt-0.5 leading-none">
            <span
              className="text-4xl sm:text-[42px] font-black tracking-tight transition-colors"
              style={{ color: statusCssColor }}
            >
              {displayLiters}
            </span>
            <span
              className="text-2xl sm:text-[26px] font-black transition-colors"
              style={{ color: statusCssColor }}
            >
              L
            </span>
          </div>
          <span className="text-xs sm:text-[13px] font-semibold text-[var(--foreground)]/80 mt-1">
            {litersLeft !== null ? `${percent}% of ${FUEL_CAPACITY_LITERS} L` : `Standby · ${FUEL_CAPACITY_LITERS} L`}
          </span>
        </div>
      </div>
    </div>
  );
}
