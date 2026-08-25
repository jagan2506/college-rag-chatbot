import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';

export function StickyMobileCTA({ onLaunchApp }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Show when scrolled down past 450px
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      setIsVisible(scrollY > 450);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="md:hidden fixed bottom-4 left-4 right-4 z-40 animate-slide-up">
      <div className="p-2 rounded-2xl bg-[#0b101e]/90 backdrop-blur-xl border border-indigo-500/40 shadow-[0_10px_35px_rgba(0,0,0,0.8)] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 pl-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-cyan-400 p-[1px] flex items-center justify-center">
            <div className="w-full h-full bg-[#090d16] rounded-[7px] flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-cyan-300" />
            </div>
          </div>
          <div>
            <div className="text-xs font-bold text-white">CollegeMind AI</div>
            <div className="text-[10px] text-slate-400">Campus Q&A Engine</div>
          </div>
        </div>

        <button
          onClick={onLaunchApp}
          className="min-h-[48px] px-5 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 shadow-md shadow-indigo-500/30 flex items-center gap-2 active:scale-95 transition-transform"
        >
          <span>Try Chatbot</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
