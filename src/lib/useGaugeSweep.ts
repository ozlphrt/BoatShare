'use client';

import { useEffect, useRef, useState } from 'react';

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Performs a synchronized marine helm instrument self-test sweep once `ready` is true:
 * 0 -> 100% (fast ease-out) -> targetPercent (smooth ease-in-out).
 * Subsequent updates to targetPercent animate directly to the new value.
 */
export function useGaugeSweep(
  targetPercent: number,
  enabled = true,
  ready = true
): number {
  const clampedTarget = enabled ? Math.max(0, Math.min(100, targetPercent)) : 0;
  const [displayPercent, setDisplayPercent] = useState<number>(0);
  const hasSweptRef = useRef(false);
  const currentRef = useRef(0);

  useEffect(() => {
    if (!ready) {
      currentRef.current = 0;
      setDisplayPercent(0);
      return;
    }

    let rafId = 0;

    if (!hasSweptRef.current) {
      hasSweptRef.current = true;
      const startTime = performance.now();
      const upDuration = 360; // Quick sweep to max with ease-out
      const holdDuration = 70;
      const downDuration = 620; // Smooth settle to value with ease-in-out

      const tick = (now: number) => {
        const elapsed = now - startTime;

        if (elapsed < upDuration) {
          const progress = easeOutCubic(elapsed / upDuration);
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

    // Subsequent value updates: smooth ease-in-out from current to new target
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
  }, [clampedTarget, ready]);

  return displayPercent;
}
