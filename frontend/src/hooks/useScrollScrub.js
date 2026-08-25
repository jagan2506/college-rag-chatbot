import { useState, useEffect, useRef } from 'react';

/**
 * High-performance scroll scrubber hook that computes scroll progress (0 to 1)
 * of a target container using requestAnimationFrame to prevent main-thread jank.
 */
export function useScrollScrub(containerRef, options = {}) {
  const {
    offsetStart = 0,
    offsetEnd = 1,
    disabled = false
  } = options;

  const [progress, setProgress] = useState(0);
  const rafId = useRef(null);
  const isReducedMotion = useRef(false);

  useEffect(() => {
    isReducedMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  useEffect(() => {
    if (disabled || isReducedMotion.current) return;

    const calculateProgress = () => {
      if (!containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight || document.documentElement.clientHeight;

      // Calculate relative position within viewport
      const totalDist = rect.height + windowHeight;
      const currentPos = windowHeight - rect.top;

      let rawProgress = currentPos / totalDist;
      rawProgress = Math.max(0, Math.min(1, rawProgress));

      // Remap between offsetStart and offsetEnd
      const normalizedProgress = (rawProgress - offsetStart) / (offsetEnd - offsetStart);
      const clampedProgress = Math.max(0, Math.min(1, normalizedProgress));

      setProgress(Number(clampedProgress.toFixed(4)));
    };

    const onScrollOrResize = () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
      rafId.current = requestAnimationFrame(calculateProgress);
    };

    calculateProgress();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [containerRef, offsetStart, offsetEnd, disabled]);

  return progress;
}
