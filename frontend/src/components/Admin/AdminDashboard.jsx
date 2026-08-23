import React, { useState, useEffect, useRef } from 'react';
import { api } from '../../services/api';
import { useChat } from '../../context/ChatContext';
import { ChunkViewerModal } from './ChunkViewerModal';
import {
  UploadCloud,
  FileText,
  Trash2,
  Eye,
  Layers,
  Users,
  MessageSquare,
  CheckCircle,
  AlertCircle,
  Clock,
  Sparkles,
  FileUp,
  RefreshCw
} from 'lucide-react';

export function AdminDashboard() {
  const { refreshDocuments } = useChat();
  const [stats, setStats] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [uploadError, setUploadError] = useState(null);
  const [uploadSuccess, setUploadSuccess] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [docTitle, setDocTitle] = useState('');
  const [viewingDocId, setViewingDocId] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const loadData = async () => {
    try {
      setLoadingDocs(true);
      const [statsRes, docsRes] = await Promise.all([
        api.getAdminStats(),
        api.getDocuments()
      ]);

      if (statsRes.success) setStats(statsRes.stats);
      if (docsRes.success) setDocuments(docsRes.documents);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoadingDocs(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleFileSelect = (file) => {
    if (!file) return;
    const allowed = ['.pdf', '.docx', '.doc', '.txt', '.md'];
    const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    
    if (!allowed.includes(ext)) {
      setUploadError(`Unsupported file format (${ext}). Please select PDF, DOCX, TXT, or MD.`);
      return;
    }

    setSelectedFile(file);
    setDocTitle(file.name.replace(/\.[^/.]+$/, '').replace(/_/g, ' '));
    setUploadError(null);
    setUploadSuccess(null);
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;

    setUploading(true);
    setUploadError(null);
    setUploadSuccess(null);
    setUploadProgress('Extracting text and generating vector embeddings...');

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('title', docTitle);

    try {
      const res = await api.uploadDocument(formData);
      if (res.success) {
        setUploadSuccess(`Successfully processed "${docTitle}" (${res.chunkCount} vector chunks created)!`);
        setSelectedFile(null);
        setDocTitle('');
        if (fileInputRef.current) fileInputRef.current.value = '';
        loadData();
        refreshDocuments();
      }
    } catch (err) {
      setUploadError(err.message || 'Failed to upload and vectorize document.');
    } finally {
      setUploading(false);
      setUploadProgress(null);
    }
  };

  const handleDelete = async (docId, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"? All associated vector embeddings will be removed permanently.`)) {
      return;
    }

    try {
      await api.deleteDocument(docId);
      loadData();
      refreshDocuments();
    } catch (err) {
      alert(`Delete failed: ${err.message}`);
    }
  };

  return (
    <div className="admin-view">
      <div className="admin-header">
        <h2>Administrator Control Center</h2>
        <p>Manage college documents, monitor vector embeddings, and review system metrics.</p>
      </div>

      {/* Stats Cards Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">
            <FileText size={24} />
          </div>
          <div>
            <div className="stat-val">{stats?.totalDocuments ?? documents.length}</div>
            <div className="stat-label">Knowledge Base Docs</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple">
            <Layers size={24} />
          </div>
          <div>
            <div className="stat-val">{stats?.totalChunks ?? 0}</div>
            <div className="stat-label">Vector Embeddings</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon emerald">
            <Users size={24} />
          </div>
          <div>
            <div className="stat-val">{stats?.totalUsers ?? 0}</div>
            <div className="stat-label">Registered Users</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon amber">
            <MessageSquare size={24} />
          </div>
          <div>
            <div className="stat-val">{stats?.totalMessages ?? 0}</div>
            <div className="stat-label">RAG Queries Processed</div>
          </div>
        </div>
      </div>

      {/* Upload Dropzone Section */}
      <div className="upload-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <FileUp size={22} color="#06b6d4" />
          <h3 style={{ fontSize: '1.2rem' }}>Upload College Document</h3>
        </div>

        {uploadError && (
          <div style={{
            background: 'rgba(244, 63, 94, 0.15)',
            border: '1px solid rgba(244, 63, 94, 0.3)',
            borderRadius: '8px',
            padding: '12px 16px',
            color: '#fb7185',
            fontSize: '0.85rem',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <AlertCircle size={16} />
            <span>{uploadError}</span>
          </div>
        )}

        {uploadSuccess && (
          <div style={{
            background: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: '8px',
            padding: '12px 16px',
            color: '#34d399',
            fontSize: '0.85rem',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <CheckCircle size={16} />
            <span>{uploadSuccess}</span>
          </div>
        )}

        <div
          className={`dropzone ${isDragOver ? 'dragover' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragOver(false);
            if (e.dataTransfer.files?.[0]) {
              handleFileSelect(e.dataTransfer.files[0]);
            }
          }}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            type="file"
            ref={fileInputRef}
            style={{ display: 'none' }}
            accept=".pdf,.docx,.doc,.txt,.md"
            onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
          />
          <div className="dropzone-icon">
            <UploadCloud size={24} />
          </div>
          <h4 style={{ fontSize: '1rem', marginBottom: '4px' }}>
            {selectedFile ? selectedFile.name : 'Choose a file or drag & drop here'}
          </h4>
          <p style={{ color: '#94a3b8', fontSize: '0.82rem' }}>
            Supports PDF, DOCX, TXT, MD (Max 25MB) • Auto text extraction, token chunking & vector embedding
          </p>
        </div>

        {selectedFile && (
          <form onSubmit={handleUploadSubmit} style={{ marginTop: '18px' }}>
            <div className="form-group">
              <label className="form-label">Document Display Title</label>
              <input
                type="text"
                required
                className="form-input"
                placeholder="e.g. Student Code of Conduct 2026"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={uploading}
              className="btn-new-chat"
              style={{ width: '100%', margin: '10px 0 0', padding: '12px' }}
            >
              {uploading ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <RefreshCw size={16} className="spin" />
                  <span>{uploadProgress || 'Vectorizing Chunks...'}</span>
                </div>
              ) : (
                <>
                  <Sparkles size={18} />
                  <span>Process & Ingest to Vector Database</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>

      {/* Documents Table */}
      <div className="docs-table-card">
        <div className="table-header-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileText size={18} color="#06b6d4" />
            <h3 style={{ fontSize: '1.05rem' }}>Indexed Knowledge Base Documents</h3>
          </div>
          <button
            className="nav-btn"
            onClick={loadData}
            title="Refresh list"
            style={{ padding: '6px 10px', fontSize: '0.78rem' }}
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>

        {loadingDocs ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
            Loading document registry...
          </div>
        ) : documents.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
            No documents uploaded yet. Upload your first college PDF or document above.
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Document Title</th>
                <th>File Format</th>
                <th>Status</th>
                <th>Vector Chunks</th>
                <th>Uploaded</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((doc) => (
                <tr key={doc.id}>
                  <td>
                    <div style={{ fontWeight: '600', color: '#f8fafc' }}>{doc.title}</div>
                    <div style={{ fontSize: '0.74rem', color: '#64748b' }}>{doc.filename}</div>
                  </td>
                  <td>
                    <span style={{
                      padding: '2px 8px',
                      background: 'rgba(255, 255, 255, 0.06)',
                      borderRadius: '4px',
                      fontSize: '0.72rem',
                      fontFamily: 'monospace'
                    }}>
                      {doc.fileType || 'TXT'}
                    </span>
                  </td>
                  <td>
                    <span className={`status-pill ${doc.status || 'ready'}`}>
                      {doc.status === 'ready' && <CheckCircle size={11} />}
                      {doc.status === 'processing' && <Clock size={11} />}
                      {doc.status === 'error' && <AlertCircle size={11} />}
                      {doc.status || 'ready'}
                    </span>
                  </td>
                  <td>
                    <span style={{ fontWeight: '600', color: '#38bdf8' }}>
                      {doc.chunkCount || 0}
                    </span>
                  </td>
                  <td>
                    <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                      {new Date(doc.createdAt).toLocaleDateString()}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '6px' }}>
                      <button
                        className="nav-btn"
                        style={{ padding: '6px 8px' }}
                        title="Inspect Vector Chunks"
                        onClick={() => setViewingDocId(doc.id)}
                      >
                        <Eye size={14} />
                      </button>
                      <button
                        className="nav-btn"
                        style={{ padding: '6px 8px', color: '#fb7185' }}
                        title="Delete Document"
                        onClick={() => handleDelete(doc.id, doc.title)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Chunk Viewer Modal */}
      {viewingDocId && (
        <ChunkViewerModal
          documentId={viewingDocId}
          onClose={() => setViewingDocId(null)}
        />
      )}
    </div>
  );
}
