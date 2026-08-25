import React, { useState } from 'react';
import { Bot, Sparkles, Menu, X, ArrowRight, ShieldCheck } from 'lucide-react';

export function LandingNavbar({ onLaunchApp, onOpenAuth, onAdminClick, setCursorType, resetCursor }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-[#07090e]/75 backdrop-blur-xl border-b border-white/[0.08] transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo */}
          <div 
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            onMouseEnter={() => setCursorType?.('link')}
            onMouseLeave={resetCursor}
          >
            <div className="relative w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 p-[1.5px] shadow-[0_0_20px_rgba(99,102,241,0.4)] group-hover:shadow-[0_0_30px_rgba(56,189,248,0.6)] transition-all duration-300">
              <div className="w-full h-full bg-[#090d16] rounded-[10px] flex items-center justify-center">
                <Bot className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-extrabold tracking-tight text-white font-sans">
                  CollegeMind<span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400">.AI</span>
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  RAG 2.0
                </span>
              </div>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <button
              onClick={() => scrollToSection('login-portal')}
              className="hover:text-white transition-colors duration-200"
              onMouseEnter={() => setCursorType?.('link')}
              onMouseLeave={resetCursor}
            >
              Access Portals
            </button>
            <button
              onClick={() => scrollToSection('features')}
              className="hover:text-white transition-colors duration-200"
              onMouseEnter={() => setCursorType?.('link')}
              onMouseLeave={resetCursor}
            >
              Features
            </button>
            <button
              onClick={() => scrollToSection('chat-preview')}
              className="hover:text-white transition-colors duration-200"
              onMouseEnter={() => setCursorType?.('link')}
              onMouseLeave={resetCursor}
            >
              Live Demo
            </button>
            <button
              onClick={onAdminClick}
              className="flex items-center gap-1.5 text-slate-400 hover:text-indigo-300 transition-colors duration-200"
              onMouseEnter={() => setCursorType?.('link')}
              onMouseLeave={resetCursor}
            >
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              Admin Portal
            </button>
          </div>

          {/* Action CTAs */}
          <div className="hidden md:flex items-center gap-3.5">
            <button
              onClick={onOpenAuth}
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors rounded-lg hover:bg-white/[0.05]"
              onMouseEnter={() => setCursorType?.('link')}
              onMouseLeave={resetCursor}
            >
              Sign In
            </button>
            <button
              onClick={onLaunchApp}
              className="relative group px-5 py-2.5 rounded-xl font-semibold text-sm text-white overflow-hidden shadow-[0_0_20px_rgba(99,102,241,0.35)] hover:shadow-[0_0_30px_rgba(99,102,241,0.6)] active:scale-95 transition-all duration-200"
              onMouseEnter={() => setCursorType?.('cta')}
              onMouseLeave={resetCursor}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 group-hover:opacity-90 transition-opacity" />
              <span className="relative flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-200 animate-pulse" />
                Launch Chatbot
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </span>
            </button>
          </div>

          {/* Mobile Hamburger Button */}
          <div className="md:hidden flex items-center gap-2">
            <button
              onClick={onLaunchApp}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-indigo-600 to-cyan-500 text-white shadow-sm"
            >
              Try Bot
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="w-11 h-11 flex items-center justify-center rounded-xl bg-white/[0.06] text-slate-200 hover:text-white border border-white/10 active:scale-95 transition-transform"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden px-4 pt-3 pb-6 bg-[#090e18]/95 backdrop-blur-2xl border-b border-white/10 space-y-3 animate-fade-in">
          <div className="space-y-1">
            <button
              onClick={() => scrollToSection('login-portal')}
              className="w-full text-left px-4 py-3 rounded-xl text-base font-medium text-slate-200 hover:bg-white/[0.06]"
            >
              Access Portals (Student & Admin)
            </button>
            <button
              onClick={() => scrollToSection('features')}
              className="w-full text-left px-4 py-3 rounded-xl text-base font-medium text-slate-200 hover:bg-white/[0.06]"
            >
              Features & Queries
            </button>
            <button
              onClick={() => scrollToSection('chat-preview')}
              className="w-full text-left px-4 py-3 rounded-xl text-base font-medium text-slate-200 hover:bg-white/[0.06]"
            >
              Interactive Live Demo
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onAdminClick?.();
              }}
              className="w-full text-left px-4 py-3 rounded-xl text-base font-medium text-indigo-300 hover:bg-white/[0.06] flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              Admin Document Portal
            </button>
          </div>

          <div className="pt-2 border-t border-white/10 flex flex-col gap-2.5">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAuth();
              }}
              className="w-full py-3 rounded-xl font-medium text-sm text-slate-200 bg-white/[0.06] border border-white/10 text-center"
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onLaunchApp();
              }}
              className="w-full py-3 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 text-center shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-cyan-200" />
              Launch CollegeMind AI
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
