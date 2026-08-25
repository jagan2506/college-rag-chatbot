import React, { useState, useRef, useEffect } from 'react';
import { useChat } from '../../context/ChatContext';
import { Send, Filter, Sparkles, FileText } from 'lucide-react';

export function MessageInput() {
  const { sendMessage, loadingMessage, documents, selectedDocFilter, setSelectedDocFilter } = useChat();
  const [text, setText] = useState('');
  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 140)}px`;
    }
  }, [text]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    if (!text.trim() || loadingMessage) return;
    sendMessage(text);
    setText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  return (
    <div className="chat-input-container">
      {/* Document Filter Bar */}
      {documents.length > 0 && (
        <div className="doc-filter-bar">
          <Filter size={13} color="#06b6d4" />
          <span>Knowledge Scope:</span>
          <select
            className="doc-select"
            value={selectedDocFilter}
            onChange={(e) => setSelectedDocFilter(e.target.value)}
          >
            <option value="">All Uploaded Documents ({documents.length})</option>
            {documents.map((doc) => (
              <option key={doc.id} value={doc.id}>
                📄 {doc.title}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Input Box */}
      <div className="chat-input-box">
        <textarea
          ref={textareaRef}
          rows={1}
          className="chat-textarea"
          placeholder="Ask anything about admissions, attendance, housing, grading, or campus policies..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loadingMessage}
        />

        <button
          type="button"
          className="btn-send"
          onClick={handleSubmit}
          disabled={!text.trim() || loadingMessage}
          title="Send Question (Enter)"
        >
          {loadingMessage ? (
            <div className="typing-dots">
              <div className="typing-dot" />
              <div className="typing-dot" />
              <div className="typing-dot" />
            </div>
          ) : (
            <Send size={18} />
          )}
        </button>
      </div>

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        padding: '6px 4px 0',
        fontSize: '0.72rem',
        color: '#64748b'
      }}>
        <span>Press <strong>Enter</strong> to send, <strong>Shift + Enter</strong> for new line</span>
        <span>Grounded RAG with Citations</span>
      </div>
    </div>
  );
}
