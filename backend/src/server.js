import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { config } from './config/env.js';
import { db } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import documentRoutes from './routes/documentRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { parseDocument } from './utils/parsers.js';
import { splitIntoChunks } from './services/chunking.js';
import { generateEmbeddingsBatch } from './services/embeddings.js';
import { connectMongoDB } from './config/mongo.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Static uploads route
const uploadsPath = path.resolve(__dirname, '../uploads');
if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true });
}
app.use('/uploads', express.static(uploadsPath));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/admin', adminRoutes);

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'College RAG Chatbot Backend',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    stats: db.getStats()
  });
});

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'College RAG Chatbot API is online and running.',
    docs: '/api/health'
  });
});

// Global 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, error: `Route not found: ${req.method} ${req.url}` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[Unhandled Error]:', err);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal Server Error'
  });
});

// Auto-seed sample college documents on initial boot if empty
async function autoSeedSampleDocuments() {
  const docs = db.getAllDocuments();
  if (docs.length > 0) return;

  console.log('[Auto-Seed] Initializing knowledge base with sample college documents...');
  const sampleDocsDir = path.resolve(__dirname, '../../sample-docs');
  
  if (!fs.existsSync(sampleDocsDir)) return;

  const files = fs.readdirSync(sampleDocsDir);
  for (const file of files) {
    if (file.endsWith('.txt') || file.endsWith('.pdf') || file.endsWith('.docx')) {
      const filePath = path.join(sampleDocsDir, file);
      const title = file.replace(/\.[^/.]+$/, '').replace(/_/g, ' ');
      
      try {
        console.log(`[Auto-Seed] Parsing and vectorizing: ${file}...`);
        const { text, totalPages, metadata } = await parseDocument(filePath, file);
        
        const admin = db.data.users.find(u => u.role === 'admin');
        const document = db.createDocument({
          title,
          filename: file,
          fileType: path.extname(file).replace('.', '').toUpperCase(),
          fileSize: fs.statSync(filePath).size,
          uploadedBy: admin ? admin.id : 'system',
          status: 'ready',
          totalPages
        });

        const rawChunks = splitIntoChunks(text, document.id);
        const embeddedChunks = await generateEmbeddingsBatch(rawChunks);
        db.insertChunks(embeddedChunks);

        db.updateDocument(document.id, {
          chunkCount: embeddedChunks.length,
          extractedChars: text.length,
          metadata
        });

        console.log(`[Auto-Seed] Loaded ${embeddedChunks.length} chunks for ${title}.`);
      } catch (e) {
        console.error(`[Auto-Seed] Error loading ${file}:`, e.message);
      }
    }
  }
  console.log('[Auto-Seed] Sample documents seeded successfully!');
}

const PORT = config.port;
app.listen(PORT, async () => {
  console.log(`=================================================`);
  console.log(`🚀 College RAG Chatbot Server running on port ${PORT}`);
  console.log(`📚 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔑 Default Admin: ${config.defaultAdmin.email} | Password: ${config.defaultAdmin.password}`);
  console.log(`=================================================`);
  await connectMongoDB();
  await autoSeedSampleDocuments();
});
