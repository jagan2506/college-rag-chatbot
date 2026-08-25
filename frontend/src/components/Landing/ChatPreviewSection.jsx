import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, 
  User, 
  Send, 
  Sparkles, 
  FileText, 
  ExternalLink, 
  Check, 
  X, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

const sampleQueries = [
  {
    id: 'attendance',
    shortPrompt: 'Minimum Attendance Rules',
    query: 'What is the minimum attendance required to appear for semester exams?',
    answer: 'According to the official **Academic Grading & Attendance Rules (Section 4.2)**:\n\n• Students must maintain a minimum of **75% aggregate attendance** in all registered lecture and laboratory courses.\n• An attendance buffer between **65% and 74%** may be condoned by the Dean of Academics strictly on valid medical grounds with documented hospital proof.\n• Students below 65% attendance will receive an "Incomplete" (I) grade and will be barred from final examinations.',
    source: {
      documentTitle: 'Academic_Grading_and_Attendance_Rules.pdf',
      page: 3,
      section: 'Section 4.2: Attendance Eligibility & Condonation',
      snippet: 'Mandatory minimum attendance of 75% in all lectures, practicals, and tutorials. Medical condonation requires submission of form MED-1 within 3 working days.',
      score: '96.8%'
    }
  },
  {
    id: 'hostel',
    shortPrompt: 'Hostel Curfew & Fees',
    query: 'What are the hostel curfew timings and night pass rules?',
    answer: 'Based on the **Campus Facilities and Housing Guide (Section 2.1)**:\n\n• The standard entry curfew is **9:30 PM** on weekdays and **10:30 PM** on weekends for all residential blocks.\n• **Night-Out Passes** must be requested via the campus ERP portal at least **12 hours in advance** and require SMS authorization from registered parents/guardians.',
    source: {
      documentTitle: 'Campus_Facilities_and_Housing_Guide.pdf',
      page: 8,
      section: 'Section 2.1: Residential Timings & Security',
      snippet: 'Hostel main gates close promptly at 21:30 hrs. Late entries without pre-approved digital passes will be recorded for disciplinary review.',
      score: '94.2%'
    }
  },
  {
    id: 'labs',
    shortPrompt: 'AI & Robotics Lab Hours',
    query: 'Where is the AI/ML research lab and what are the access timings?',
    answer: 'Per the **Campus Facilities Guide (Section 5.3)**:\n\n• The Advanced AI & Robotics Research Lab is located in the **Turing Innovation Block, 3rd Floor (Room 304)**.\n• Regular hours: **8:00 AM – 8:00 PM** (Mon–Fri).\n• 24/7 access is granted to postgraduate and final-year capstone students upon faculty advisor badge authorization.',
    source: {
      documentTitle: 'Campus_Facilities_and_Housing_Guide.pdf',
      page: 14,
      section: 'Section 5.3: Specialized Research Computing',
      snippet: 'Room 304 houses GPU workstations and robotic testbeds. Open to enrolled project teams between 08:00 and 20:00 weekdays.',
      score: '98.1%'
    }
  }
];

export function ChatPreviewSection({ onLaunchApp, setCursorType, resetCursor }) {
  const [selectedQueryIndex, setSelectedQueryIndex] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [showCitationDrawer, setShowCitationDrawer] = useState(false);
  const [activeSource, setActiveSource] = useState(sampleQueries[0].source);

  const activeQuery = sampleQueries[selectedQueryIndex];
  const typingTimerRef = useRef(null);

  // Trigger simulated typing when query changes
  const runQuerySimulation = (index) => {
    if (typingTimerRef.current) clearInterval(typingTimerRef.current);
    setSelectedQueryIndex(index);
    setActiveSource(sampleQueries[index].source);
    setTypedText('');
    setIsThinking(true);
    setIsTyping(false);
    setShowCitationDrawer(false);

    // Thinking delay (500ms)
    setTimeout(() => {
      setIsThinking(false);
      setIsTyping(true);

      const fullAnswer = sampleQueries[index].answer;
      let charIdx = 0;

      typingTimerRef.current = setInterval(() => {
        charIdx += 4; // Type in small chunks for natural speed
        if (charIdx <= fullAnswer.length) {
          setTypedText(fullAnswer.slice(0, charIdx));
        } else {
          setTypedText(fullAnswer);
          setIsTyping(false);
          clearInterval(typingTimerRef.current);
        }
      }, 20);
    }, 450);
  };

  useEffect(() => {
    runQuerySimulation(0);
    return () => {
      if (typingTimerRef.current) clearInterval(typingTimerRef.current);
    };
  }, []);

  return (
    <section id="chat-preview" className="py-24 bg-[#07090e] relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-indigo-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-4">
            Interactive RAG Playground
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight font-sans">
            Experience Instant, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-300 to-violet-400">
              Verifiable Answers
            </span>
          </h2>
          <p className="mt-4 text-sm sm:text-base text-slate-400">
            Tap sample questions below to watch CollegeMind AI retrieve document chunks, evaluate semantic similarity, and format source-backed answers.
          </p>
        </div>

        {/* Interactive Query Chips Selector */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-8">
          {sampleQueries.map((q, idx) => (
            <button
              key={q.id}
              onClick={() => runQuerySimulation(idx)}
              className={`min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 flex items-center gap-2 active:scale-95 ${
                selectedQueryIndex === idx
                  ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-lg shadow-indigo-500/30 scale-105 border-transparent'
                  : 'bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 border border-white/10'
              }`}
              onMouseEnter={() => setCursorType?.('link')}
              onMouseLeave={resetCursor}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{q.shortPrompt}</span>
            </button>
          ))}
        </div>

        {/* Mock Chat Terminal Container */}
        <div 
          className="rounded-3xl p-1 bg-gradient-to-b from-white/15 via-white/5 to-transparent shadow-[0_25px_70px_rgba(0,0,0,0.8)] backdrop-blur-2xl"
          onMouseEnter={() => setCursorType?.('preview')}
          onMouseLeave={resetCursor}
        >
          <div className="w-full rounded-[22px] bg-[#0b101c]/95 border border-white/10 overflow-hidden flex flex-col">
            
            {/* Terminal Window Bar */}
            <div className="px-5 py-3.5 bg-[#080c16] border-b border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                <span className="ml-2 text-xs font-mono text-slate-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                  CollegeMind AI Session
                </span>
              </div>
              <span className="text-[11px] font-mono text-emerald-400 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                Grounding: Strict 100%
              </span>
            </div>

            {/* Chat Messages Stream */}
            <div className="p-5 sm:p-7 space-y-6 min-h-[340px] flex flex-col justify-start">
              
              {/* User Message Bubble */}
              <div className="flex items-start gap-3 self-end max-w-[90%] sm:max-w-[80%] flex-row-reverse">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shrink-0 shadow-md">
                  <User className="w-4 h-4" />
                </div>
                <div className="p-4 rounded-2xl rounded-tr-sm bg-indigo-600/30 border border-indigo-500/30 text-white text-sm sm:text-base font-medium shadow-lg">
                  {activeQuery.query}
                </div>
              </div>

              {/* Bot Message Bubble */}
              <div className="flex items-start gap-3 self-start max-w-[92%] sm:max-w-[85%]">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 flex items-center justify-center text-white shrink-0 shadow-md shadow-indigo-500/20">
                  <Bot className="w-4 h-4 text-cyan-200" />
                </div>

                <div className="flex-1 space-y-3">
                  
                  {/* Thinking Indicator */}
                  {isThinking ? (
                    <div className="p-4 rounded-2xl rounded-tl-sm bg-white/[0.04] border border-white/10 flex items-center gap-2 text-slate-400 text-xs">
                      <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" />
                      <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce [animation-delay:0.2s]" />
                      <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce [animation-delay:0.4s]" />
                      <span className="ml-1 text-slate-300">Searching campus vector chunks...</span>
                    </div>
                  ) : (
                    <div className="p-5 rounded-2xl rounded-tl-sm bg-white/[0.04] border border-white/10 text-slate-200 text-sm leading-relaxed shadow-xl whitespace-pre-line font-normal">
                      {typedText}
                      {isTyping && (
                        <span className="inline-block w-2 h-4 ml-1 bg-cyan-400 animate-pulse align-middle" />
                      )}
                    </div>
                  )}

                  {/* Interactive Citation Chip (Shows when answer is finished or typing) */}
                  {!isThinking && typedText.length > 20 && (
                    <div className="animate-fade-in pt-1">
                      <button
                        onClick={() => setShowCitationDrawer(!showCitationDrawer)}
                        className="min-h-[44px] px-3.5 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-xs font-semibold flex items-center gap-2 active:scale-95 transition-all shadow-md"
                        onMouseEnter={() => setCursorType?.('link')}
                        onMouseLeave={resetCursor}
                      >
                        <FileText className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Source: {activeSource.documentTitle} (Page {activeSource.page})</span>
                        <span className="ml-1 px-1.5 py-0.5 rounded bg-cyan-400/20 text-[10px] font-mono text-cyan-200">
                          {activeSource.score} match
                        </span>
                        <ExternalLink className="w-3 h-3 text-cyan-400 ml-1" />
                      </button>
                    </div>
                  )}

                  {/* Expanded Source Details Drawer / Bottom Sheet */}
                  {showCitationDrawer && (
                    <div className="p-4 rounded-2xl bg-[#090d16] border border-cyan-500/30 space-y-2 animate-fade-in text-xs">
                      <div className="flex items-center justify-between pb-2 border-b border-white/10">
                        <div className="flex items-center gap-2">
                          <Check className="w-4 h-4 text-emerald-400" />
                          <span className="font-semibold text-white">{activeSource.section}</span>
                        </div>
                        <button
                          onClick={() => setShowCitationDrawer(false)}
                          className="text-slate-400 hover:text-white p-1"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-slate-300 italic font-serif">
                        "{activeSource.snippet}"
                      </p>
                      <div className="text-[10px] text-slate-500 font-mono pt-1">
                        Verified against official Apex Institute Registrar Repository
                      </div>
                    </div>
                  )}

                </div>
              </div>

            </div>

            {/* Mock Bottom Input Bar */}
            <div className="p-4 bg-[#080c16] border-t border-white/[0.08] flex items-center justify-between gap-3">
              <div className="flex-1 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-slate-400 text-xs">
                <span>Ask about attendance, courses, hostels, lab timings...</span>
              </div>
              <button
                onClick={onLaunchApp}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 text-white font-semibold text-xs flex items-center gap-1.5 active:scale-95 shadow-md"
                onMouseEnter={() => setCursorType?.('cta')}
                onMouseLeave={resetCursor}
              >
                <span>Launch Live Bot</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
