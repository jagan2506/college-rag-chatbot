import React, { useState, useRef } from 'react';
import { Search, Database, Sparkles, BookOpenCheck, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

const steps = [
  {
    step: '01',
    title: 'Ask in Plain English',
    tag: 'Natural Language Query',
    icon: Search,
    color: 'from-cyan-500 to-blue-500',
    description: 'Students ask complex campus questions such as "What is the fee payment grace period?" or "Where is the IoT Robotics lab?" without needing specific keywords.',
    detail: 'Handles typo tolerance, contextual follow-ups, and student terminology.'
  },
  {
    step: '02',
    title: 'Vector Semantic Search',
    tag: 'Dense Embeddings',
    icon: Database,
    color: 'from-blue-500 to-indigo-600',
    description: 'The query is converted into dense vector embeddings and matched against pre-indexed college document chunks using exact cosine similarity search.',
    detail: 'Retrieves the top-k highest scoring paragraphs within < 80ms.'
  },
  {
    step: '03',
    title: 'Grounded LLM Synthesis',
    tag: 'Zero-Hallucination Prompt',
    icon: Sparkles,
    color: 'from-indigo-600 to-violet-600',
    description: 'Retrieved text chunks are injected into a strict system prompt. The AI generates an answer strictly constrained to the official college policy text.',
    detail: 'Unknown or out-of-domain questions safely trigger official office referral.'
  },
  {
    step: '04',
    title: 'Answer with Source Citations',
    tag: 'Traceable References',
    icon: BookOpenCheck,
    color: 'from-violet-600 to-emerald-500',
    description: 'The response is rendered in rich markdown accompanied by interactive citation chips displaying document titles, exact page numbers, and snippet previews.',
    detail: 'Students verify every claim against the college registrar’s official PDF.'
  }
];

export function HowItWorks({ setCursorType, resetCursor }) {
  const [activeMobileStep, setActiveMobileStep] = useState(0);
  const carouselRef = useRef(null);

  const handleScrollMobile = () => {
    if (!carouselRef.current) return;
    const scrollLeft = carouselRef.current.scrollLeft;
    const width = carouselRef.current.offsetWidth;
    const index = Math.round(scrollLeft / width);
    setActiveMobileStep(index);
  };

  const scrollToStep = (index) => {
    if (!carouselRef.current) return;
    const width = carouselRef.current.offsetWidth;
    carouselRef.current.scrollTo({
      left: index * width,
      behavior: 'smooth'
    });
    setActiveMobileStep(index);
  };

  return (
    <section id="how-it-works" className="py-24 bg-[#07090e] relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-cyan-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-4">
            RAG Execution Architecture
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight font-sans">
            How CollegeMind AI <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400">
              Retrieves & Verifies Truth
            </span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-400">
            A 4-step retrieval-augmented generation pipeline ensuring 100% factual campus answers with verifiable sources.
          </p>
        </div>

        {/* DESKTOP VIEW: 4-Step Connected Flow with Laser Connectors */}
        <div className="hidden md:grid grid-cols-4 gap-6 relative">
          
          {/* SVG Laser Connector Line */}
          <div className="absolute top-24 left-[12%] right-[12%] h-0.5 bg-gradient-to-r from-cyan-500 via-indigo-500 to-emerald-500 opacity-30 z-0" />

          {steps.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative z-10 flex flex-col group p-6 rounded-2xl bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.08] hover:border-indigo-400/50 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 shadow-xl shadow-black/40"
                onMouseEnter={() => setCursorType?.('node', item.step)}
                onMouseLeave={resetCursor}
              >
                {/* Step Top Badge */}
                <div className="flex items-center justify-between mb-6">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${item.color} p-[1.5px] shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform`}>
                    <div className="w-full h-full bg-[#090d16] rounded-[10px] flex items-center justify-center">
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                  </div>
                  <span className="text-2xl font-mono font-black text-slate-600 group-hover:text-indigo-400 transition-colors">
                    {item.step}
                  </span>
                </div>

                <span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-400 mb-1">
                  {item.tag}
                </span>

                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-cyan-200 transition-colors">
                  {item.title}
                </h3>

                <p className="text-xs text-slate-400 leading-relaxed mb-4 flex-1">
                  {item.description}
                </p>

                <div className="pt-3 border-t border-white/[0.08] text-[11px] font-medium text-slate-500">
                  {item.detail}
                </div>
              </div>
            );
          })}
        </div>

        {/* MOBILE VIEW (<768px): Touch Swipeable Carousel with Snap Points */}
        <div className="md:hidden">
          <div
            ref={carouselRef}
            onScroll={handleScrollMobile}
            className="flex overflow-x-auto snap-x snap-mandatory scrollbar-none gap-4 pb-4 px-2"
            style={{ scrollSnapType: 'x mandatory' }}
          >
            {steps.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="snap-center shrink-0 w-[88vw] max-w-sm p-6 rounded-2xl bg-[#0d1322] border border-white/10 shadow-2xl flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${item.color} p-[1.5px] flex items-center justify-center`}>
                        <div className="w-full h-full bg-[#090d16] rounded-[10px] flex items-center justify-center">
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                      </div>
                      <span className="text-3xl font-mono font-extrabold text-indigo-400/80">
                        {item.step}
                      </span>
                    </div>

                    <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400 block mb-1">
                      {item.tag}
                    </span>

                    <h3 className="text-xl font-bold text-white mb-2">
                      {item.title}
                    </h3>

                    <p className="text-sm text-slate-300 leading-relaxed mb-4">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/10 text-xs font-medium text-slate-400">
                    💡 {item.detail}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Carousel Pagination Controls & Dots */}
          <div className="flex items-center justify-between mt-4 px-2">
            <div className="flex items-center gap-2">
              {steps.map((_, i) => (
                <button
                  key={i}
                  onClick={() => scrollToStep(i)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    activeMobileStep === i ? 'w-8 bg-cyan-400' : 'w-2 bg-white/20'
                  }`}
                  aria-label={`Go to step ${i + 1}`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => scrollToStep(Math.max(0, activeMobileStep - 1))}
                disabled={activeMobileStep === 0}
                className="w-10 h-10 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center text-white disabled:opacity-30 active:scale-95 transition-transform"
                aria-label="Previous step"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => scrollToStep(Math.min(steps.length - 1, activeMobileStep + 1))}
                disabled={activeMobileStep === steps.length - 1}
                className="w-10 h-10 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center text-white disabled:opacity-30 active:scale-95 transition-transform"
                aria-label="Next step"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
