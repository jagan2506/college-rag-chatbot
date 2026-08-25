import React from 'react';
import { GraduationCap, ShieldCheck, ArrowRight, Sparkles, BookOpen, FileUp, Database, CheckCircle2, Key } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function RolePortalDashboard({ onLaunchStudent, onLaunchAdmin, onOpenAuthWithRole, setCursorType, resetCursor }) {
  const { login, signup } = useAuth();

  const handleOneClickStudent = async () => {
    try {
      const studentEmail = `student_${Math.floor(Math.random() * 9000 + 1000)}@apex.edu`;
      await signup('Campus Student', studentEmail, 'Student@123', 'student');
      onLaunchStudent?.();
    } catch (err) {
      // If signup failed or user exists, fallback to login/auth modal
      onOpenAuthWithRole?.('student');
    }
  };

  const handleOneClickAdmin = async () => {
    try {
      await login('admin@apex.edu', 'Admin@123456');
      onLaunchAdmin?.();
    } catch (err) {
      onOpenAuthWithRole?.('admin');
    }
  };

  return (
    <section id="login-portal" className="py-20 bg-[#06080d] relative overflow-hidden border-t border-white/[0.06]">
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div 
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-xs font-semibold uppercase tracking-wider text-slate-300 mb-4"
            onMouseEnter={() => setCursorType?.('link')}
            onMouseLeave={resetCursor}
          >
            <Key className="w-3.5 h-3.5 text-cyan-400" />
            <span>Role-Based Access Dashboard</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Simple Login & Access Hub
          </h2>
          <p className="mt-3 text-slate-400 text-sm sm:text-base leading-relaxed">
            Choose your portal below for instant access to student query intelligence or campus administration tools.
          </p>
        </div>

        {/* Portal Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* 1. Student Portal Card */}
          <div 
            className="group relative rounded-3xl p-1 bg-gradient-to-b from-cyan-500/30 via-white/5 to-transparent shadow-[0_15px_40px_rgba(0,0,0,0.5)] transition-all duration-300 hover:shadow-[0_20px_50px_rgba(56,189,248,0.2)]"
            onMouseEnter={() => setCursorType?.('preview')}
            onMouseLeave={resetCursor}
          >
            <div className="h-full rounded-[22px] bg-[#0c111e]/95 p-7 sm:p-9 border border-white/10 flex flex-col justify-between">
              <div>
                {/* Header Badge */}
                <div className="flex items-center justify-between mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <GraduationCap className="w-7 h-7 text-cyan-400" />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-cyan-400/10 text-cyan-300 border border-cyan-400/20">
                    Student Portal
                  </span>
                </div>

                <h3 className="text-2xl font-bold text-white mb-3">
                  Student Campus Assistant
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed mb-6">
                  Ask questions about course syllabus, exam timetables, fee breakdowns, and campus hostel policies with instant grounded citations.
                </p>

                {/* Feature Bullet Points */}
                <ul className="space-y-3 mb-8 text-xs text-slate-300">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>Real-time semantic search with source page citations</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>Multi-turn conversational memory & suggested questions</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>Zero guesswork — strict refusal if context is missing</span>
                  </li>
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 pt-4 border-t border-white/[0.08]">
                <button
                  onClick={onLaunchStudent}
                  className="w-full group/btn py-3.5 px-5 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 shadow-lg shadow-cyan-500/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-cyan-200" />
                  <span>Enter Student Chatbot</span>
                  <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={handleOneClickStudent}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-cyan-300 hover:text-white bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/20 transition-all flex items-center justify-center gap-2"
                >
                  <span>⚡ 1-Click Instant Student Login</span>
                </button>
              </div>

            </div>
          </div>

          {/* 2. Admin Portal Card */}
          <div 
            className="group relative rounded-3xl p-1 bg-gradient-to-b from-indigo-500/30 via-white/5 to-transparent shadow-[0_15px_40px_rgba(0,0,0,0.5)] transition-all duration-300 hover:shadow-[0_20px_50px_rgba(99,102,241,0.2)]"
            onMouseEnter={() => setCursorType?.('preview')}
            onMouseLeave={resetCursor}
          >
            <div className="h-full rounded-[22px] bg-[#0c111e]/95 p-7 sm:p-9 border border-white/10 flex flex-col justify-between">
              <div>
                {/* Header Badge */}
                <div className="flex items-center justify-between mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <ShieldCheck className="w-7 h-7 text-indigo-400" />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-indigo-400/10 text-indigo-300 border border-indigo-400/20">
                    Admin Portal
                  </span>
                </div>

                <h3 className="text-2xl font-bold text-white mb-3">
                  Campus Knowledge Manager
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed mb-6">
                  Manage official university knowledge base. Upload PDF, DOCX, and TXT documents, inspect chunks, and monitor vector embeddings.
                </p>

                {/* Feature Bullet Points */}
                <ul className="space-y-3 mb-8 text-xs text-slate-300">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>Drag-and-drop document upload (PDF, DOCX, TXT)</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>Automatic chunking with configurable token overlap</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>Vector index inspection, document deletion & re-indexing</span>
                  </li>
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 pt-4 border-t border-white/[0.08]">
                <button
                  onClick={onLaunchAdmin}
                  className="w-full group/btn py-3.5 px-5 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-lg shadow-indigo-500/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <Database className="w-4 h-4 text-indigo-200" />
                  <span>Enter Admin Dashboard</span>
                  <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={handleOneClickAdmin}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-indigo-300 hover:text-white bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 transition-all flex items-center justify-center gap-2"
                >
                  <span>⚡ 1-Click Admin Login (admin@apex.edu)</span>
                </button>
              </div>

            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
