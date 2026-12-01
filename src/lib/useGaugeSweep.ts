'use client';

import { useEffect, useRef, useState } from 'react';

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Performs a marine helm instrument self-test sweep on initial mount:
 * 0 -> 100% (max) -> targetPercent.
 * Subsequent updates to targetPercent animate directly to the new value.
 */
export function useGaugeSweep(targetPercent: number, enabled = true): number {
  const clampedTarget = enabled ? Math.max(0, Math.min(100, targetPercent)) : 0;
  const [displayPercent, setDisplayPercent] = useState<number>(0);
  const hasSweptRef = useRef(false);
  const currentRef = useRef(0);

  useEffect(() => {
    if (!enabled) {
      currentRef.current = 0;
      setDisplayPercent(0);
      return;
    }

    let rafId = 0;

    if (!hasSweptRef.current) {
      hasSweptRef.current = true;
      const startTime = performance.now();
      const upDuration = 480;
      const holdDuration = 90;
      const downDuration = 540;

      const tick = (now: number) => {
        const elapsed = now - startTime;

        if (elapsed < upDuration) {
          const progress = easeInOutCubic(elapsed / upDuration);
          const val = progress * 100;
          currentRef.current = val;
          setDisplayPercent(val);
          rafId = requestAnimationFrame(tick);
        } else if (elapsed < upDuration + holdDuration) {
          currentRef.current = 100;
          setDisplayPercent(100);
          rafId = requestAnimationFrame(tick);
        } else if (elapsed < upDuration + holdDuration + downDuration) {
          const downElapsed = elapsed - upDuration - holdDuration;
          const progress = easeInOutCubic(downElapsed / downDuration);
          const val = 100 + (clampedTarget - 100) * progress;
          currentRef.current = val;
          setDisplayPercent(val);
          rafId = requestAnimationFrame(tick);
        } else {
          currentRef.current = clampedTarget;
          setDisplayPercent(clampedTarget);
        }
      };

      rafId = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(rafId);
    }

    // Subsequent value updates: smooth tween from current to new target
    const from = currentRef.current;
    const startTime = performance.now();
    const duration = 450;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      if (elapsed < duration) {
        const progress = easeInOutCubic(elapsed / duration);
        const val = from + (clampedTarget - from) * progress;
        currentRef.current = val;
        setDisplayPercent(val);
        rafId = requestAnimationFrame(tick);
      } else {
        currentRef.current = clampedTarget;
        setDisplayPercent(clampedTarget);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [clampedTarget, enabled]);

  return displayPercent;
}
