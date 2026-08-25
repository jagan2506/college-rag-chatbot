import React, { useRef, useEffect } from 'react';
import { useChat } from '../../context/ChatContext';
import { MessageItem } from './MessageItem';
import { MessageInput } from './MessageInput';
import { Sparkles, GraduationCap, Clock, Award, ShieldAlert, BookOpen } from 'lucide-react';

const SUGGESTIONS = [
  {
    icon: Clock,
    title: 'Attendance Regulations',
    prompt: 'What is the minimum mandatory attendance required for exam eligibility?'
  },
  {
    icon: Award,
    title: 'Scholarship Details',
    prompt: 'What are the criteria and deadlines for the Dean’s Merit Scholarship?'
  },
  {
    icon: BookOpen,
    title: 'Library Hours & Facilities',
    prompt: 'What are the operating hours and rules for the main university library?'
  },
  {
    icon: GraduationCap,
    title: 'Grading System & GPA',
    prompt: 'How are quality points calculated for Grade A+ and Grade A?'
  }
];

export function ChatInterface() {
  const { messages, loadingMessage, loadingHistory, sendMessage } = useChat();
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loadingMessage]);

  return (
    <div className="chat-container">
      <div className="messages-area">
        {loadingHistory ? (
          <div style={{ margin: 'auto', textAlign: 'center', color: '#94a3b8' }}>
            <div className="typing-dots" style={{ justifyContent: 'center', marginBottom: '12px' }}>
              <div className="typing-dot" />
              <div className="typing-dot" />
              <div className="typing-dot" />
            </div>
            <p style={{ fontSize: '0.88rem' }}>Loading conversation history...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="welcome-hero">
            <div className="welcome-icon">
              <GraduationCap size={32} />
            </div>
            <h2>Apex AI Campus Assistant</h2>
            <p>
              Ask any question about university policies, academic regulations, dorm housing, fees, and campus facilities. All answers are strictly grounded in official college documents with citations.
            </p>

            <div className="prompt-suggestions">
              {SUGGESTIONS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <button
                    key={idx}
                    className="suggestion-card"
                    onClick={() => sendMessage(item.prompt)}
                  >
                    <Icon size={18} />
                    <div>
                      <div style={{ fontWeight: '600', marginBottom: '2px' }}>{item.title}</div>
                      <div style={{ color: '#94a3b8', fontSize: '0.78rem' }}>"{item.prompt}"</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <MessageItem key={msg.id} message={msg} />
          ))
        )}

        {loadingMessage && (
          <div className="message-wrapper assistant">
            <div className="msg-avatar ai">
              <Sparkles size={18} />
            </div>
            <div className="message-bubble">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#94a3b8', fontSize: '0.85rem' }}>
                <span>Searching vector database & synthesizing response</span>
                <div className="typing-dots">
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <MessageInput />
    </div>
  );
}
