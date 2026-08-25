import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, FileText, CheckCircle2, Bookmark } from 'lucide-react';

export function SourceCitation({ sources }) {
  const [isOpen, setIsOpen] = useState(false);

  if (!sources || sources.length === 0) return null;

  return (
    <div className="sources-card">
      <div className="sources-header" onClick={() => setIsOpen(!isOpen)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Bookmark size={14} color="#06b6d4" />
          <span>Cited Sources ({sources.length})</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', color: '#94a3b8' }}>
          <span>{isOpen ? 'Hide References' : 'View References'}</span>
          {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </div>
      </div>

      {isOpen && (
        <div className="sources-list">
          {sources.map((src, idx) => {
            const scorePct = Math.round((src.relevanceScore || 0) * 100);
            return (
              <div key={idx} className="source-item">
                <div className="source-top">
                  <div className="source-title">
                    <FileText size={14} color="#38bdf8" />
                    <span>{src.documentTitle || src.filename}</span>
                    <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 'normal' }}>
                      (Page {src.pageNumber || 1})
                    </span>
                  </div>
                  {scorePct > 0 && (
                    <span className="source-score" title="Vector Cosine Match Score">
                      {scorePct}% match
                    </span>
                  )}
                </div>
                <div className="source-snippet">
                  "{src.snippet || src.text}"
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
