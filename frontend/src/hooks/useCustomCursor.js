import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * High-performance dynamic cursor hook with lerp smoothing, morphing states,
 * particle trail generation, and accessibility/touch device guards.
 */
export function useCustomCursor() {
  const [cursorState, setCursorState] = useState({
    type: 'default', // 'default' | 'cta' | 'link' | 'card' | 'node' | 'preview'
    label: '',
    hidden: false,
    active: false,
  });

  const [particles, setParticles] = useState([]);
  const [isEnabled, setIsEnabled] = useState(false);

  // Position references for 60fps lerp loop
  const targetPos = useRef({ x: -100, y: -100 });
  const currentPos = useRef({ x: -100, y: -100 });
  const lastTrailPos = useRef({ x: -100, y: -100 });
  const magneticPos = useRef({ x: 0, y: 0, active: false });
  const rafId = useRef(null);
  const cursorRef = useRef(null);
  const ringRef = useRef(null);

  // Check hardware capabilities, screen width, and reduced motion preferences
  useEffect(() => {
    const checkEnabled = () => {
      const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
      const canHover = window.matchMedia('(hover: hover)').matches;
      const isWideEnough = window.innerWidth >= 768;
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      setIsEnabled(hasFinePointer && canHover && isWideEnough && !prefersReducedMotion);
    };

    checkEnabled();
    window.addEventListener('resize', checkEnabled);
    return () => window.removeEventListener('resize', checkEnabled);
  }, []);

  // 60fps Lerp animation loop using requestAnimationFrame
  useEffect(() => {
    if (!isEnabled) return;

    const LERP_FACTOR = 0.16;

    const loop = () => {
      // Lerp smooth coordinates
      currentPos.current.x += (targetPos.current.x - currentPos.current.x) * LERP_FACTOR;
      currentPos.current.y += (targetPos.current.y - currentPos.current.y) * LERP_FACTOR;

      // Update cursor dot directly in DOM for max 60fps responsiveness
      if (cursorRef.current) {
        const dotX = magneticPos.current.active ? targetPos.current.x + magneticPos.current.x * 0.3 : targetPos.current.x;
        const dotY = magneticPos.current.active ? targetPos.current.y + magneticPos.current.y * 0.3 : targetPos.current.y;
        cursorRef.current.style.transform = `translate3d(${dotX}px, ${dotY}px, 0)`;
      }

      // Update trailing morph ring with smoothed coordinates
      if (ringRef.current) {
        const ringX = magneticPos.current.active ? currentPos.current.x + magneticPos.current.x * 0.2 : currentPos.current.x;
        const ringY = magneticPos.current.active ? currentPos.current.y + magneticPos.current.y * 0.2 : currentPos.current.y;
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }

      // Trail particle generator on fast mouse movement
      const dist = Math.hypot(
        targetPos.current.x - lastTrailPos.current.x,
        targetPos.current.y - lastTrailPos.current.y
      );

      if (dist > 35) {
        lastTrailPos.current = { x: targetPos.current.x, y: targetPos.current.y };
        setParticles(prev => {
          const newParticle = {
            id: Date.now() + Math.random(),
            x: targetPos.current.x,
            y: targetPos.current.y,
            size: Math.min(dist * 0.2, 8)
          };
          return [...prev.slice(-8), newParticle];
        });
      }

      rafId.current = requestAnimationFrame(loop);
    };

    rafId.current = requestAnimationFrame(loop);

    return () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, [isEnabled]);

  // Clean up older particles
  useEffect(() => {
    if (particles.length === 0) return;
    const timer = setTimeout(() => {
      setParticles(prev => prev.slice(1));
    }, 400);
    return () => clearTimeout(timer);
  }, [particles]);

  // Mouse event listeners
  useEffect(() => {
    if (!isEnabled) return;

    const handleMouseMove = (e) => {
      targetPos.current.x = e.clientX;
      targetPos.current.y = e.clientY;

      if (cursorState.hidden) {
        setCursorState(prev => ({ ...prev, hidden: false }));
      }
    };

    const handleMouseDown = () => {
      setCursorState(prev => ({ ...prev, active: true }));
    };

    const handleMouseUp = () => {
      setCursorState(prev => ({ ...prev, active: false }));
    };

    const handleMouseLeave = () => {
      setCursorState(prev => ({ ...prev, hidden: true }));
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    document.body.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      document.body.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [isEnabled, cursorState.hidden]);

  // Handler functions to attach to interactive elements
  const setCursorType = useCallback((type = 'default', label = '') => {
    if (!isEnabled) return;
    setCursorState(prev => ({ ...prev, type, label }));
  }, [isEnabled]);

  const setMagneticOffset = useCallback((x = 0, y = 0, active = false) => {
    magneticPos.current = { x, y, active };
  }, []);

  const resetCursor = useCallback(() => {
    if (!isEnabled) return;
    setCursorState(prev => ({ ...prev, type: 'default', label: '' }));
    magneticPos.current = { x: 0, y: 0, active: false };
  }, [isEnabled]);

  return {
    isEnabled,
    cursorRef,
    ringRef,
    cursorState,
    particles,
    setCursorType,
    setMagneticOffset,
    resetCursor,
  };
}
