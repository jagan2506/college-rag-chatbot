import React, { useRef, useEffect, useState } from 'react';
import { Sparkles, ArrowRight, Play, CheckCircle2, FileText, Database, Cpu, MessageSquare } from 'lucide-react';
import { useScrollScrub } from '../../hooks/useScrollScrub';

export function HeroSection({ onLaunchApp, onLaunchAdmin, onExploreClick, setCursorType, resetCursor }) {
  const heroRef = useRef(null);
  const canvasRef = useRef(null);
  const [mouseParallax, setMouseParallax] = useState({ x: 0, y: 0 });

  // Scroll scrub progress for mobile animation (0 to 1)
  const scrollProgress = useScrollScrub(heroRef, { offsetStart: 0, offsetEnd: 0.8 });

  // Mouse Parallax listener (Desktop only, max 18px offset)
  useEffect(() => {
    const isDesktop = window.innerWidth >= 768 && window.matchMedia('(hover: hover)').matches;
    if (!isDesktop) return;

    let rafId;
    const handleMouseMove = (e) => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const { innerWidth, innerHeight } = window;
        const offsetX = (e.clientX / innerWidth - 0.5) * 36; // -18 to +18px
        const offsetY = (e.clientY / innerHeight - 0.5) * 36;
        setMouseParallax({ x: offsetX, y: offsetY });
      });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  // Canvas RAG dataflow visual (Canvas animation driven by time on desktop and scrollProgress on mobile)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const resize = () => {
      if (!canvas) return;
      canvas.width = canvas.offsetWidth * window.devicePixelRatio || 600;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio || 360;
    };
    resize();
    window.addEventListener('resize', resize);

    // Particle nodes representing RAG pipeline
    const nodes = [
      { x: 0.15, y: 0.5, label: 'Docs', color: '#38bdf8' },
      { x: 0.40, y: 0.35, label: 'Chunks', color: '#6366f1' },
      { x: 0.40, y: 0.65, label: 'Vectors', color: '#8b5cf6' },
      { x: 0.65, y: 0.5, label: 'Retriever', color: '#38bdf8' },
      { x: 0.85, y: 0.5, label: 'Answer', color: '#10b981' }
    ];

    let t = 0;
    const render = () => {
      t += 0.02;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // On mobile scrub, add scroll-based phase shift
      const phase = (window.innerWidth < 768 ? scrollProgress * Math.PI * 4 : 0) + t;

      // Draw connection lines with neon glow
      ctx.lineWidth = 2 * window.devicePixelRatio;
      ctx.strokeStyle = 'rgba(99, 102, 241, 0.25)';

      const connections = [
        [0, 1], [0, 2], [1, 3], [2, 3], [3, 4]
      ];

      connections.forEach(([from, to]) => {
        const n1 = nodes[from];
        const n2 = nodes[to];
        ctx.beginPath();
        ctx.moveTo(n1.x * w, n1.y * h);
        ctx.lineTo(n2.x * w, n2.y * h);
        ctx.stroke();

        // Traveling pulse packet
        const packetProgress = (phase * 0.4 + from * 0.3) % 1;
        const px = n1.x * w + (n2.x * w - n1.x * w) * packetProgress;
        const py = n1.y * h + (n2.y * h - n1.y * h) * packetProgress;

        ctx.fillStyle = '#38bdf8';
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(px, py, 3.5 * window.devicePixelRatio, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Draw Nodes
      nodes.forEach((node, i) => {
        const nx = node.x * w;
        const ny = node.y * h + Math.sin(phase + i) * 6;

        // Outer glow circle
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.strokeStyle = node.color;
        ctx.lineWidth = 2 * window.devicePixelRatio;
        ctx.shadowColor = node.color;
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(nx, ny, 16 * window.devicePixelRatio, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Center dot
        ctx.fillStyle = node.color;
        ctx.beginPath();
        ctx.arc(nx, ny, 5 * window.devicePixelRatio, 0, Math.PI * 2);
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, [scrollProgress]);

  return (
    <section
      ref={heroRef}
      className="relative min-h-[92vh] flex items-center justify-center pt-28 pb-16 overflow-hidden bg-[#07090e]"
    >
      {/* Dynamic Background Parallax Gradients */}
      <div
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[720px] h-[520px] bg-gradient-to-tr from-indigo-600/25 via-cyan-500/20 to-transparent rounded-full blur-[140px] transition-transform duration-200 ease-out"
        style={{
          transform: `translate(calc(-50% + ${mouseParallax.x}px), ${mouseParallax.y}px)`,
        }}
      />
      <div
        className="pointer-events-none absolute top-1/3 -right-20 w-[450px] h-[450px] bg-violet-600/15 rounded-full blur-[130px] transition-transform duration-300 ease-out"
        style={{
          transform: `translate(${-mouseParallax.x * 0.8}px, ${-mouseParallax.y * 0.8}px)`,
        }}
      />

      {/* Subtle Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293d18_1px,transparent_1px),linear-gradient(to_bottom,#1f293d18_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_70%,transparent_100%)] pointer-events-none" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center z-10">
        
        {/* Top Floating Badge */}
        <div 
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/15 backdrop-blur-md shadow-lg shadow-indigo-500/5 mb-8 hover:border-cyan-400/40 transition-colors"
          onMouseEnter={() => setCursorType?.('link')}
          onMouseLeave={resetCursor}
        >
          <span className="flex h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Official Campus RAG Intelligence
          </span>
          <span className="text-slate-500">|</span>
          <span className="text-xs font-medium text-cyan-300">
            Zero Hallucinations
          </span>
        </div>

        {/* Hero Headline */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-4xl font-sans leading-[1.1] sm:leading-[1.12]">
          Ask your college <br className="hidden sm:inline" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-300 to-violet-400">
            anything.
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mt-6 text-base sm:text-xl text-slate-400 max-w-2xl font-normal leading-relaxed">
          Instant, source-backed answers retrieved directly from official syllabus, fee structures, hostel policies, and campus manuals with verifiable page citations.
        </p>

        {/* Dual CTA Buttons */}
        <div className="mt-9 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
          {/* Primary CTA: Student Chat */}
          <button
            onClick={onLaunchApp}
            className="w-full sm:w-auto group relative px-8 py-4 rounded-2xl font-bold text-base text-white shadow-[0_0_35px_rgba(99,102,241,0.4)] hover:shadow-[0_0_50px_rgba(99,102,241,0.7)] active:scale-95 transition-all duration-200"
            onMouseEnter={() => setCursorType?.('cta')}
            onMouseLeave={resetCursor}
          >
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-cyan-600 via-indigo-600 to-violet-600 group-hover:opacity-95 transition-opacity" />
            <span className="relative flex items-center justify-center gap-2.5">
              <Sparkles className="w-5 h-5 text-cyan-200" />
              Student Portal
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </span>
          </button>

          {/* Secondary CTA: Admin Dashboard */}
          <button
            onClick={onLaunchAdmin || onExploreClick}
            className="w-full sm:w-auto px-7 py-4 rounded-2xl font-semibold text-base text-slate-300 hover:text-white bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 backdrop-blur-md active:scale-95 transition-all duration-200 flex items-center justify-center gap-2"
            onMouseEnter={() => setCursorType?.('link')}
            onMouseLeave={resetCursor}
          >
            <Database className="w-4 h-4 text-indigo-400" />
            Admin Dashboard
          </button>
        </div>

        {/* Value Prop Micro Badges */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-5 text-xs text-slate-400 font-medium">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>PDF, DOCX & TXT Ingestion</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Strict Citation Grounding</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Sub-Second Vector Search</span>
          </div>
        </div>

        {/* Interactive RAG Visual Pipeline Card */}
        <div 
          className="mt-14 w-full max-w-3xl rounded-3xl p-1 bg-gradient-to-b from-white/15 via-white/5 to-transparent shadow-[0_20px_60px_rgba(0,0,0,0.6)] backdrop-blur-xl"
          onMouseEnter={() => setCursorType?.('preview')}
          onMouseLeave={resetCursor}
        >
          <div className="w-full rounded-[22px] bg-[#0c111e]/90 p-5 sm:p-7 border border-white/10 flex flex-col items-center">
            <div className="w-full flex items-center justify-between pb-4 mb-2 border-b border-white/[0.08] text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-semibold text-slate-200">RAG Semantic Pipeline Engine</span>
              </div>
              <span className="hidden sm:inline text-slate-500 font-mono">text-embedding-3 / cosine-similarity</span>
            </div>

            {/* Canvas Node Animator */}
            <div className="w-full h-44 sm:h-52 relative flex items-center justify-center">
              <canvas
                ref={canvasRef}
                className="w-full h-full block"
              />
            </div>

            {/* Pipeline Stage Indicators */}
            <div className="w-full grid grid-cols-4 gap-2 pt-4 border-t border-white/[0.08] text-center text-[11px] font-medium text-slate-400">
              <div className="flex flex-col items-center gap-1">
                <FileText className="w-4 h-4 text-cyan-400" />
                <span>1. Parse Docs</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Database className="w-4 h-4 text-indigo-400" />
                <span>2. Vector Index</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Cpu className="w-4 h-4 text-violet-400" />
                <span>3. Semantic Top-K</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <MessageSquare className="w-4 h-4 text-emerald-400" />
                <span>4. Grounded LLM</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
