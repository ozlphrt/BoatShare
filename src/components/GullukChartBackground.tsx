'use client';

import React from 'react';

const basePath =
  process.env.NEXT_PUBLIC_BASE_PATH ??
  (process.env.NODE_ENV === 'production' ? '/BoatShare' : '');

/**
 * Bathymetric Nautical Chart Background
 * Renders the user-provided hydrographic chart full-bleed in dark mode,
 * and subtly inverted/blended onto the matte grey deck canvas in light mode.
 */
export function GullukChartBackground() {
  return (
    <div
      className="fixed inset-0 pointer-events-none -z-10 overflow-hidden select-none"
      aria-hidden="true"
    >
      <img
        src={`${basePath}/chart-bg.jpg`}
        alt=""
        style={{ opacity: 'var(--chart-opacity, 1)' }}
        className="w-full h-full object-cover object-center grayscale invert contrast-125 mix-blend-multiply dark:grayscale-0 dark:invert-0 dark:contrast-100 dark:mix-blend-normal"
      />
    </div>
  );
}
