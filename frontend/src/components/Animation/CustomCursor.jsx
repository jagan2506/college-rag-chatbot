import React from 'react';
import { Plus, Eye, ArrowUpRight } from 'lucide-react';

/**
 * Modern custom cursor component with lerp-smoothed trailing ring,
 * contextual morphing, and particle trails.
 */
export function CustomCursor({ cursorRef, ringRef, cursorState, particles, isEnabled }) {
  if (!isEnabled) return null;

  const { type, label, hidden, active } = cursorState;

  // Determine ring size and styles based on morph type
  const getRingStyles = () => {
    switch (type) {
      case 'cta':
        return 'w-14 h-14 bg-indigo-500/20 border-indigo-400 scale-110 shadow-[0_0_20px_rgba(99,102,241,0.5)]';
      case 'link':
        return 'w-8 h-8 bg-transparent border-cyan-400 scale-90 border-[1.5px]';
      case 'card':
      case 'preview':
        return 'w-12 h-12 bg-indigo-950/80 border-indigo-400/80 backdrop-blur-sm shadow-[0_0_15px_rgba(99,102,241,0.3)]';
      case 'node':
        return 'w-10 h-10 bg-cyan-500/20 border-cyan-300 animate-pulse-slow';
      default:
        return 'w-7 h-7 bg-transparent border-indigo-400/60';
    }
  };

  return (
    <div className={`pointer-events-none fixed inset-0 z-50 transition-opacity duration-300 ${hidden ? 'opacity-0' : 'opacity-100'}`}>
      {/* Particle trail */}
      {particles.map(p => (
        <div
          key={p.id}
          className="absolute rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500 opacity-60 transition-all duration-500 ease-out"
          style={{
            left: `${p.x}px`,
            top: `${p.y}px`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            transform: 'translate(-50%, -50%) scale(0.2)',
            opacity: 0,
          }}
        />
      ))}

      {/* Trailing smoothed morph ring */}
      <div
        ref={ringRef}
        className={`absolute -top-3.5 -left-3.5 rounded-full border transition-[width,height,background-color,border-color,transform] duration-200 ease-out flex items-center justify-center ${getRingStyles()}`}
        style={{ willChange: 'transform' }}
      >
        {/* Contextual Icon or Label */}
        {type === 'preview' && (
          <Eye className="w-4 h-4 text-cyan-300 animate-fade-in" />
        )}
        {type === 'card' && (
          <Plus className="w-4 h-4 text-indigo-300 animate-fade-in" />
        )}
        {type === 'link' && (
          <ArrowUpRight className="w-3.5 h-3.5 text-cyan-300 opacity-80" />
        )}
        {label && (
          <span className="text-[10px] font-semibold tracking-wider uppercase text-white/90">
            {label}
          </span>
        )}
      </div>

      {/* Instant center dot */}
      <div
        ref={cursorRef}
        className={`absolute -top-1 -left-1 w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_8px_#38bdf8] transition-transform duration-75 ${
          active ? 'scale-150 bg-indigo-400' : ''
        }`}
        style={{ willChange: 'transform' }}
      />
    </div>
  );
}
