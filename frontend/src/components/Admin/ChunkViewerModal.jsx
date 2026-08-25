import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { X, Layers, FileText, Hash } from 'lucide-react';

export function ChunkViewerModal({ documentId, onClose }) {
  const [docData, setDocData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadChunks() {
      try {
        const res = await api.getDocument(documentId);
        if (res.success) {
          setDocData(res);
        }
      } catch (err) {
        setError('Failed to load document chunks');
      } finally {
        setLoading(false);
      }
    }
    if (documentId) {
      loadChunks();
    }
  }, [documentId]);

  if (!documentId) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal-card" style={{ maxWidth: '780px', maxHeight: '85vh', display: 'flex', flexDirection: 'column' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="brand-icon" style={{ width: '32px', height: '32px' }}>
              <Layers size={18} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.15rem' }}>
                {docData?.document?.title || 'Document Vector Chunks'}
              </h3>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                {docData?.document?.filename} ({docData?.chunks?.length || 0} Total Vector Chunks)
              </span>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', paddingRight: '6px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
              Loading chunks from vector storage...
            </div>
          ) : error ? (
            <div style={{ color: '#fb7185', textAlign: 'center', padding: '30px' }}>
              {error}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {docData?.chunks?.map((chunk, idx) => (
                <div
                  key={chunk.id || idx}
                  style={{
                    background: 'rgba(15, 23, 42, 0.7)',
                    border: '1px solid rgba(148, 163, 184, 0.12)',
                    borderRadius: '10px',
                    padding: '14px 16px'
                  }}
                >
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '8px',
                    fontSize: '0.78rem',
                    color: '#38bdf8',
                    fontWeight: '600'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Hash size={13} />
                      <span>Chunk #{chunk.chunkIndex + 1} (Page {chunk.pageNumber || 1})</span>
                    </div>
                    <span style={{ color: '#94a3b8', fontSize: '0.72rem' }}>
                      ~{Math.round(chunk.tokenCount || chunk.textSnippet?.length / 4)} tokens
                    </span>
                  </div>
                  <p style={{
                    fontSize: '0.84rem',
                    lineHeight: '1.6',
                    color: '#e2e8f0',
                    whiteSpace: 'pre-wrap',
                    fontFamily: 'monospace'
                  }}>
                    {chunk.textSnippet || chunk.text}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
