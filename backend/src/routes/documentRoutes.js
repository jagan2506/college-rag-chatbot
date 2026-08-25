import express from 'express';
import path from 'path';
import fs from 'fs';
import { db } from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/admin.js';
import { upload } from '../middleware/upload.js';
import { parseDocument } from '../utils/parsers.js';
import { splitIntoChunks } from '../services/chunking.js';
import { generateEmbeddingsBatch } from '../services/embeddings.js';

const router = express.Router();

// GET /api/documents - List all documents (Public / Authenticated)
router.get('/', authenticateToken, (req, res) => {
  try {
    const documents = db.getAllDocuments();
    return res.json({
      success: true,
      count: documents.length,
      documents
    });
  } catch (err) {
    console.error('[Document List Error]:', err);
    return res.status(500).json({ success: false, error: 'Failed to retrieve documents.' });
  }
});

// GET /api/documents/:id - Single document with chunks preview
router.get('/:id', authenticateToken, (req, res) => {
  try {
    const doc = db.findDocumentById(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, error: 'Document not found.' });
    }

    const chunks = db.getChunksByDocumentId(req.params.id);
    return res.json({
      success: true,
      document: doc,
      chunks: chunks.map(c => ({
        id: c.id,
        chunkIndex: c.chunkIndex,
        pageNumber: c.pageNumber,
        tokenCount: c.text.length / 4,
        textSnippet: c.text.slice(0, 300) + (c.text.length > 300 ? '...' : '')
      }))
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to retrieve document details.' });
  }
});

// POST /api/documents - Upload and process new document (Admin only)
router.post('/', authenticateToken, requireAdmin, upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, error: 'No document file provided for upload.' });
  }

  const { title } = req.body;
  const originalName = req.file.originalname;
  const docTitle = title?.trim() || originalName.replace(/\.[^/.]+$/, '');
  const filePath = req.file.path;
  const ext = path.extname(originalName).toLowerCase();

  // Create initial document record with status "processing"
  const document = db.createDocument({
    title: docTitle,
    filename: originalName,
    storedFilename: req.file.filename,
    fileType: ext.replace('.', '').toUpperCase(),
    fileSize: req.file.size,
    uploadedBy: req.user.id,
    status: 'processing'
  });

  try {
    console.log(`[RAG Pipeline] Processing document: "${docTitle}" (${originalName})...`);

    // 1. Text Extraction
    const { text, totalPages, metadata } = await parseDocument(filePath, originalName);
    console.log(`[RAG Pipeline] Extracted ${text.length} chars across ${totalPages} estimated pages.`);

    // 2. Chunking (500-800 tokens, 15% overlap)
    const rawChunks = splitIntoChunks(text, document.id);
    console.log(`[RAG Pipeline] Generated ${rawChunks.length} chunks.`);

    if (rawChunks.length === 0) {
      throw new Error('No readable text chunks could be extracted from document.');
    }

    // 3. Embedding Generation
    console.log(`[RAG Pipeline] Generating vector embeddings for ${rawChunks.length} chunks...`);
    const chunksWithVectors = await generateEmbeddingsBatch(rawChunks);

    // 4. Store Chunks in Database & Vector Store
    db.insertChunks(chunksWithVectors);

    // 5. Update Document Status to "ready"
    const updatedDoc = db.updateDocument(document.id, {
      status: 'ready',
      totalPages,
      chunkCount: chunksWithVectors.length,
      extractedChars: text.length,
      metadata
    });

    console.log(`[RAG Pipeline] Document "${docTitle}" successfully processed and vectorized!`);

    return res.status(201).json({
      success: true,
      message: 'Document uploaded, chunked, and embedded into vector database successfully.',
      document: updatedDoc,
      chunkCount: chunksWithVectors.length
    });
  } catch (err) {
    console.error(`[RAG Pipeline Error] Processing failed for ${originalName}:`, err);
    db.updateDocument(document.id, {
      status: 'error',
      errorMessage: err.message
    });

    return res.status(500).json({
      success: false,
      error: `Document processing failed: ${err.message}`,
      documentId: document.id
    });
  }
});

// PUT /api/documents/:id - Update document metadata / re-index (Admin only)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { title } = req.body;
    const existing = db.findDocumentById(req.params.id);

    if (!existing) {
      return res.status(404).json({ success: false, error: 'Document not found.' });
    }

    const updated = db.updateDocument(req.params.id, {
      ...(title ? { title: title.trim() } : {})
    });

    return res.json({
      success: true,
      message: 'Document updated successfully.',
      document: updated
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to update document.' });
  }
});

// DELETE /api/documents/:id - Delete document and all associated chunks (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const doc = db.findDocumentById(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, error: 'Document not found.' });
    }

    // Delete file from disk if present
    if (doc.storedFilename) {
      const filePath = path.resolve(__dirname, '../../uploads', doc.storedFilename);
      if (fs.existsSync(filePath)) {
        try { fs.unlinkSync(filePath); } catch (e) {}
      }
    }

    // Cascade delete in DB and vector storage
    db.deleteDocument(req.params.id);

    return res.json({
      success: true,
      message: `Document "${doc.title}" and its vector chunks deleted successfully.`
    });
  } catch (err) {
    console.error('[Delete Document Error]:', err);
    return res.status(500).json({ success: false, error: 'Failed to delete document.' });
  }
});

export default router;
