import React from 'react';
import { Bot, Code2, ExternalLink, Heart, Shield, ArrowUp } from 'lucide-react';

export function LandingFooter({ onLaunchApp, onAdminClick, setCursorType, resetCursor }) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#05070a] border-t border-white/[0.08] pt-16 pb-12 text-slate-400 text-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-white/[0.08]">
          
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <div 
              className="flex items-center gap-3 cursor-pointer group"
              onClick={scrollToTop}
              onMouseEnter={() => setCursorType?.('link')}
              onMouseLeave={resetCursor}
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 p-[1px]">
                <div className="w-full h-full bg-[#090d16] rounded-[10px] flex items-center justify-center">
                  <Bot className="w-5 h-5 text-cyan-400" />
                </div>
              </div>
              <span className="text-lg font-extrabold text-white">
                CollegeMind<span className="text-cyan-400">.AI</span>
              </span>
            </div>

            <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
              The high-accuracy RAG (Retrieval-Augmented Generation) Campus Assistant designed for modern universities and higher education institutions.
            </p>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>All Campus Vector Indexes Operational</span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Navigation
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a 
                  href="#login-portal" 
                  className="hover:text-white transition-colors"
                  onMouseEnter={() => setCursorType?.('link')}
                  onMouseLeave={resetCursor}
                >
                  Access Portals
                </a>
              </li>
              <li>
                <a 
                  href="#features" 
                  className="hover:text-white transition-colors"
                  onMouseEnter={() => setCursorType?.('link')}
                  onMouseLeave={resetCursor}
                >
                  Features & Rules
                </a>
              </li>
              <li>
                <a 
                  href="#chat-preview" 
                  className="hover:text-white transition-colors"
                  onMouseEnter={() => setCursorType?.('link')}
                  onMouseLeave={resetCursor}
                >
                  Interactive Demo
                </a>
              </li>
              <li>
                <button
                  onClick={onLaunchApp}
                  className="text-cyan-400 hover:text-cyan-300 font-semibold"
                  onMouseEnter={() => setCursorType?.('link')}
                  onMouseLeave={resetCursor}
                >
                  Launch Chatbot App ➔
                </button>
              </li>
            </ul>
          </div>

          {/* Admin & Security */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Campus Security
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={onAdminClick}
                  className="hover:text-indigo-300 transition-colors flex items-center gap-1.5"
                  onMouseEnter={() => setCursorType?.('link')}
                  onMouseLeave={resetCursor}
                >
                  <Shield className="w-3.5 h-3.5 text-indigo-400" />
                  Admin Document Ingestion
                </button>
              </li>
              <li>
                <span className="text-slate-500">Zero External Data Leakage</span>
              </li>
              <li>
                <span className="text-slate-500">JWT Role-Based Auth</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Credits & Back to top */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            © {new Date().getFullYear()} CollegeMind AI (Apex Institute). All rights reserved.
          </div>

          <div className="flex items-center gap-6">
            <button
              onClick={scrollToTop}
              className="flex items-center gap-1 hover:text-white transition-colors"
              onMouseEnter={() => setCursorType?.('link')}
              onMouseLeave={resetCursor}
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
}
