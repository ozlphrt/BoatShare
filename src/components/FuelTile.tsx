'use client';

import React from 'react';
import { Fuel } from 'lucide-react';
import { StatusColorInfo, StatusColorLevel, FUEL_CAPACITY_LITERS } from '@/lib/calculations';
import { useGaugeSweep } from '@/lib/useGaugeSweep';

interface FuelTileProps {
  litersLeft: number | null;
  readingDate: string | null;
  percent: number;
  color: StatusColorInfo;
  ready?: boolean;
}

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: Number((cx + radius * Math.cos(rad)).toFixed(2)),
    y: Number((cy + radius * Math.sin(rad)).toFixed(2)),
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
      className={`helm-screw absolute ${className} w-3 h-3 rounded-full flex items-center justify-center pointer-events-none`}
      aria-hidden="true"
    >
      <div className="w-1.5 h-1.5 rounded-full bg-black/55 dark:bg-black/75 border border-white/10" />
    </div>
  );
}

const DIAL_GRADIENTS: Record<StatusColorLevel, { start: string; mid: string; end: string }> = {
  green: { start: '#059669', mid: '#10b981', end: '#6ee7b7' },
  yellow: { start: '#d97706', mid: '#f59e0b', end: '#fde047' },
  orange: { start: '#d97706', mid: '#f59e0b', end: '#ffd166' },
  red: { start: '#b91c1c', mid: '#ef4444', end: '#fca5a5' },
  deep_red: { start: '#7f1d1d', mid: '#dc2626', end: '#f87171' },
};

export function FuelTile({
  litersLeft,
  percent,
  color,
  ready = true,
}: FuelTileProps) {
  const displayLiters = litersLeft !== null ? Math.round(litersLeft) : '—';
  const clampedPercent = litersLeft !== null ? Math.max(0, Math.min(100, percent)) : 0;
  const sweptPercent = useGaugeSweep(clampedPercent, litersLeft !== null, ready);

  const totalSegments = 24;
  const litSegments = Math.round((sweptPercent / 100) * totalSegments);
  const cx = 160;
  const cy = 154;
  const rInner = 104;
  const rOuter = 125;
  const slotDeg = 180 / totalSegments;
  const gapDeg = 1.9;

  const grad = DIAL_GRADIENTS[color.level] ?? DIAL_GRADIENTS.orange;
  const statusCssColor = `var(--status-${color.level}, ${color.hex})`;

  return (
    <div className="helm-panel w-full rounded-2xl relative overflow-hidden px-4 pt-3.5 pb-4 transition-colors duration-200">
      {/* 4 Machined Socket Corner Screws */}
      <CornerScrew className="top-2.5 left-2.5" />
      <CornerScrew className="top-2.5 right-2.5" />
      <CornerScrew className="bottom-2.5 left-2.5" />
      <CornerScrew className="bottom-2.5 right-2.5" />

      <div className="relative w-full max-w-[316px] mx-auto">
        <svg
          viewBox="0 0 320 172"
          className="w-full h-auto block overflow-visible"
          role="progressbar"
          aria-valuenow={clampedPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Fuel left: ${displayLiters} liters`}
        >
          <defs>
            {/* Metallic Outer Bezel Gradient */}
            <linearGradient id="fuel-bezel-grad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6b7785" stopOpacity="0.65" />
              <stop offset="55%" stopColor="#2c343e" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#0f1318" stopOpacity="0.8" />
            </linearGradient>

            {/* Recessed Dial Dish Gradient */}
            <radialGradient id="fuel-dial-dish" cx="50%" cy="88%" r="72%">
              <stop offset="0%" stopColor="#0b0e12" stopOpacity="0.72" />
              <stop offset="70%" stopColor="#0e1217" stopOpacity="0.52" />
              <stop offset="100%" stopColor="#07090c" stopOpacity="0.85" />
            </radialGradient>

            {/* Lit Segment Sweep Gradient */}
            <linearGradient id="fuel-lit-grad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={grad.start} />
              <stop offset="55%" stopColor={grad.mid} />
              <stop offset="100%" stopColor={grad.end} />
            </linearGradient>

            {/* Subtle Instrument Backlight Glow */}
            <filter id="fuel-glow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor={grad.mid} floodOpacity="0.35" />
            </filter>
          </defs>

          {/* Recessed Dial Well Background */}
          <path
            d={`M ${cx - 132} ${cy} A 132 132 0 0 1 ${cx + 132} ${cy} Z`}
            fill="url(#fuel-dial-dish)"
            className="opacity-20 dark:opacity-100"
          />

          {/* Outer Machined Bezel Rim */}
          <path
            d={`M ${cx - 133} ${cy} A 133 133 0 0 1 ${cx + 133} ${cy}`}
            fill="none"
            stroke="url(#fuel-bezel-grad)"
            strokeWidth="3"
          />

          {/* Inner Bezel Rim */}
          <path
            d={`M ${cx - 98} ${cy} A 98 98 0 0 1 ${cx + 98} ${cy}`}
            fill="none"
            stroke="currentColor"
            className="text-slate-900/15 dark:text-white/12"
            strokeWidth="1.25"
          />

          {/* Unlit Recessed Track Segments */}
          {Array.from({ length: totalSegments }).map((_, idx) => {
            if (idx < litSegments) return null;
            const startDeg = -180 + idx * slotDeg + gapDeg / 2;
            const endDeg = -180 + (idx + 1) * slotDeg - gapDeg / 2;
            return (
              <path
                key={`unlit-${idx}`}
                d={createArcSector(cx, cy, rInner, rOuter, startDeg, endDeg)}
                fill="currentColor"
                className="text-slate-900/12 dark:text-[#232a33]"
                stroke="currentColor"
                strokeWidth="0.5"
              />
            );
          })}

          {/* Lit Gradient Segments */}
          <g filter="url(#fuel-glow)">
            {Array.from({ length: litSegments }).map((_, idx) => {
              const startDeg = -180 + idx * slotDeg + gapDeg / 2;
              const endDeg = -180 + (idx + 1) * slotDeg - gapDeg / 2;
              return (
                <path
                  key={`lit-${idx}`}
                  d={createArcSector(cx, cy, rInner, rOuter, startDeg, endDeg)}
                  fill="url(#fuel-lit-grad)"
                  className="transition-all duration-500"
                />
              );
            })}
          </g>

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
                className="text-slate-900/25 dark:text-white/30"
                strokeWidth={idx % 3 === 0 ? '1.6' : '1'}
                strokeLinecap="round"
              />
            );
          })}
        </svg>

        {/* Center Readout Overlay */}
        <div className="absolute inset-x-0 bottom-1.5 flex flex-col items-center justify-end text-center pointer-events-none">
          <Fuel
            className="w-5 h-5 mb-0.5 transition-colors drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]"
            style={{ color: statusCssColor }}
          />
          <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Fuel
          </span>
          <div className="flex items-baseline gap-1 mt-0.5 leading-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.35)]">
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
          <span className="text-xs sm:text-[13px] font-semibold text-[var(--foreground)]/85 mt-1">
            {litersLeft !== null ? `${percent}% of ${FUEL_CAPACITY_LITERS} L` : `Standby · ${FUEL_CAPACITY_LITERS} L`}
          </span>
        </div>
      </div>
    </div>
  );
}
