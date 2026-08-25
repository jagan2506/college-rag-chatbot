import React, { useRef, useState, useEffect } from 'react';
import { useCountUp } from '../../hooks/useCountUp';
import { MessageCircle, CheckCheck, FileSpreadsheet, Zap } from 'lucide-react';

function StatCard({ icon: Icon, targetNumber, suffix = '', prefix = '', label, sublabel, inView, setCursorType, resetCursor }) {
  const count = useCountUp(targetNumber, 1600, inView);

  return (
    <div
      className="relative group p-6 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] hover:border-indigo-500/40 backdrop-blur-md transition-all duration-300 shadow-lg shadow-black/20"
      onMouseEnter={() => setCursorType?.('card')}
      onMouseLeave={resetCursor}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 group-hover:bg-indigo-500/20 transition-all">
          <Icon className="w-5 h-5" />
        </div>
        <span className="text-[11px] font-mono font-medium text-emerald-400 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
          Live Metric
        </span>
      </div>

      <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-sans">
        {prefix}{count.toLocaleString()}{suffix}
      </div>

      <div className="mt-1 text-sm font-semibold text-slate-200">
        {label}
      </div>

      <div className="mt-0.5 text-xs text-slate-400">
        {sublabel}
      </div>
    </div>
  );
}

export function StatsCounter({ setCursorType, resetCursor }) {
  const sectionRef = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
        }
      },
      { threshold: 0.25 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="py-12 bg-[#07090e] border-y border-white/[0.06]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <StatCard
            icon={MessageCircle}
            targetNumber={10000}
            suffix="+"
            label="Queries Answered"
            sublabel="Campus-wide student inquiries"
            inView={inView}
            setCursorType={setCursorType}
            resetCursor={resetCursor}
          />
          <StatCard
            icon={CheckCheck}
            targetNumber={99}
            suffix=".4%"
            label="Citation Accuracy"
            sublabel="Directly grounded references"
            inView={inView}
            setCursorType={setCursorType}
            resetCursor={resetCursor}
          />
          <StatCard
            icon={FileSpreadsheet}
            targetNumber={500}
            suffix="+"
            label="Documents Indexed"
            sublabel="PDFs, syllabi & manuals"
            inView={inView}
            setCursorType={setCursorType}
            resetCursor={resetCursor}
          />
          <StatCard
            icon={Zap}
            targetNumber={1}
            prefix="< "
            suffix=".2s"
            label="Avg. Response Time"
            sublabel="Cosine vector similarity"
            inView={inView}
            setCursorType={setCursorType}
            resetCursor={resetCursor}
          />
        </div>
      </div>
    </section>
  );
}
