import React, { useState } from 'react';
import { 
  CreditCard, 
  FlaskConical, 
  CalendarCheck, 
  Home, 
  FileStack, 
  Quote, 
  ChevronDown 
} from 'lucide-react';

const features = [
  {
    id: 'fees',
    icon: CreditCard,
    title: 'Fee & Scholarship Queries',
    badge: 'Finance & Aid',
    color: 'from-amber-500 to-orange-500',
    summary: 'Instant clarity on tuition deadlines, installment structures, refund rules, and merit-based scholarship eligibility.',
    details: 'CollegeMind AI parses dense financial tables and payment schedules, answering questions like "What is the penalty for late semester registration?" with exact amounts and due dates.'
  },
  {
    id: 'labs',
    icon: FlaskConical,
    title: 'Lab & Facility Access',
    badge: 'Infrastructure',
    color: 'from-cyan-500 to-blue-500',
    summary: 'Rules for specialized computing labs, equipment borrowing procedures, safety protocols, and library access hours.',
    details: 'Gives precise operational hours for AI/ML labs, 3D printing centers, and high-performance computing clusters with equipment booking prerequisites.'
  },
  {
    id: 'exams',
    icon: CalendarCheck,
    title: 'Exam & Attendance Policies',
    badge: 'Academics',
    color: 'from-indigo-500 to-violet-500',
    summary: 'Clear breakdown of mandatory 75% attendance criteria, medical condonation procedures, and grading scales.',
    details: 'Quickly references CGPA calculations, supplementary exam registration steps, and internal assessment weightage from official academic handbooks.'
  },
  {
    id: 'hostel',
    icon: Home,
    title: 'Hostel & Campus Life Rules',
    badge: 'Residential',
    color: 'from-emerald-500 to-teal-500',
    summary: 'Curfew timings, guest visitor policies, room allocation guidelines, mess menus, and grievance redressal.',
    details: 'Provides students and parents instant answers on night-out pass procedures, mess rebate rules, and campus medical dispensary operating hours.'
  },
  {
    id: 'admin',
    icon: FileStack,
    title: 'Admin Document Management',
    badge: 'Admin Portal',
    color: 'from-purple-500 to-pink-500',
    summary: 'Seamless drag-and-drop ingestion for PDF, DOCX, and TXT files with live token chunking and vector indexing.',
    details: 'Admins can inspect individual vector chunks, monitor similarity scores, test embeddings, and update policy documents in real time.'
  },
  {
    id: 'citations',
    icon: Quote,
    title: 'Verifiable Source Citations',
    badge: 'Truth & Auditing',
    color: 'from-sky-500 to-indigo-500',
    summary: 'Every answer is anchored by clickable source chips showing the document name, page number, and exact text snippet.',
    details: 'Eliminates AI hallucinations with strict out-of-domain rejection when queries cannot be verified against official college material.'
  }
];

export function FeaturesSection({ setCursorType, resetCursor }) {
  const [expandedMobileId, setExpandedMobileId] = useState('fees');

  const toggleMobileAccordion = (id) => {
    setExpandedMobileId(prev => prev === id ? null : id);
  };

  return (
    <section id="features" className="py-24 bg-[#090d16] relative">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-4">
            Comprehensive Campus Intelligence
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight font-sans">
            Built for Every Corner of <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-cyan-400 to-violet-400">
              Campus Administration
            </span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-400">
            From academic grading regulations to hostel curfews, CollegeMind AI synthesizes campus manuals into instant clarity.
          </p>
        </div>

        {/* DESKTOP VIEW: Glassmorphic 3x2 Grid */}
        <div className="hidden md:grid grid-cols-3 gap-6">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.id}
                className="group relative p-7 rounded-3xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.08] hover:border-indigo-500/40 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 shadow-xl shadow-black/30 flex flex-col justify-between"
                onMouseEnter={() => setCursorType?.('card')}
                onMouseLeave={resetCursor}
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${feat.color} p-[1.5px] shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform`}>
                      <div className="w-full h-full bg-[#0d121f] rounded-[14px] flex items-center justify-center">
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/10">
                      {feat.badge}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-white mb-2.5 group-hover:text-cyan-200 transition-colors">
                    {feat.title}
                  </h3>

                  <p className="text-sm text-slate-300 leading-relaxed mb-4">
                    {feat.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/[0.08] text-xs text-slate-400 leading-normal">
                  {feat.details}
                </div>
              </div>
            );
          })}
        </div>

        {/* MOBILE VIEW (< 768px): Tappable Expandable Accordion */}
        <div className="md:hidden space-y-3.5">
          {features.map((feat) => {
            const Icon = feat.icon;
            const isExpanded = expandedMobileId === feat.id;

            return (
              <div
                key={feat.id}
                className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                  isExpanded 
                    ? 'bg-[#0f172a] border-indigo-500/40 shadow-xl' 
                    : 'bg-[#0c101c] border-white/10'
                }`}
              >
                {/* Accordion Header (Min 48px touch target) */}
                <button
                  onClick={() => toggleMobileAccordion(feat.id)}
                  className="w-full min-h-[56px] px-5 py-4 flex items-center justify-between text-left active:scale-[0.99] transition-transform"
                >
                  <div className="flex items-center gap-3.5">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${feat.color} p-[1.5px] shrink-0`}>
                      <div className="w-full h-full bg-[#0d121f] rounded-[10px] flex items-center justify-center">
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider block">
                        {feat.badge}
                      </span>
                      <h3 className="text-base font-bold text-white">
                        {feat.title}
                      </h3>
                    </div>
                  </div>

                  <div className={`w-8 h-8 rounded-full bg-white/[0.06] flex items-center justify-center text-slate-300 transition-transform duration-300 ${
                    isExpanded ? 'rotate-180 bg-indigo-500/20 text-indigo-300' : ''
                  }`}>
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {/* Accordion Content */}
                {isExpanded && (
                  <div className="px-5 pb-5 pt-1 space-y-3 animate-fade-in border-t border-white/[0.06]">
                    <p className="text-sm text-slate-200 leading-relaxed">
                      {feat.summary}
                    </p>
                    <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-xs text-slate-400 leading-relaxed">
                      💡 {feat.details}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
