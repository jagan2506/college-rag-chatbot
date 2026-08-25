import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { config } from './env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.resolve(__dirname, '../../data/database.json');

// Ensure data directory exists
const dataDir = path.dirname(DB_FILE);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Initial Database Schema
const initialData = {
  users: [],
  documents: [],
  chunks: [],
  conversations: [],
  messages: []
};

class Database {
  constructor() {
    this.data = initialData;
    this.load();
    this.seedDefaultAdmin();
  }

  load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(raw);
        // Ensure all tables exist
        for (const table of Object.keys(initialData)) {
          if (!this.data[table]) this.data[table] = [];
        }
      } else {
        this.save();
      }
    } catch (err) {
      console.error('[DB] Error loading database, initializing fresh:', err.message);
      this.data = initialData;
      this.save();
    }
  }

  save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('[DB] Error saving database:', err.message);
    }
  }

  async seedDefaultAdmin() {
    const existingAdmin = this.data.users.find(u => u.email === config.defaultAdmin.email);
    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash(config.defaultAdmin.password, 10);
      const adminUser = {
        id: uuidv4(),
        name: config.defaultAdmin.name,
        email: config.defaultAdmin.email,
        passwordHash,
        role: 'admin',
        createdAt: new Date().toISOString()
      };
      this.data.users.push(adminUser);
      this.save();
      console.log(`[DB] Seeded default admin: ${config.defaultAdmin.email} (Password: ${config.defaultAdmin.password})`);
    }
  }

  // --- Users ---
  findUserByEmail(email) {
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  findUserById(id) {
    return this.data.users.find(u => u.id === id);
  }

  createUser(userData) {
    const user = {
      id: uuidv4(),
      ...userData,
      createdAt: new Date().toISOString()
    };
    this.data.users.push(user);
    this.save();
    return user;
  }

  // --- Documents ---
  getAllDocuments() {
    return this.data.documents.map(doc => {
      const chunkCount = this.data.chunks.filter(c => c.documentId === doc.id).length;
      return { ...doc, chunkCount };
    }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  findDocumentById(id) {
    const doc = this.data.documents.find(d => d.id === id);
    if (!doc) return null;
    const chunkCount = this.data.chunks.filter(c => c.documentId === doc.id).length;
    return { ...doc, chunkCount };
  }

  createDocument(docData) {
    const doc = {
      id: uuidv4(),
      ...docData,
      status: docData.status || 'processing',
      createdAt: new Date().toISOString()
    };
    this.data.documents.push(doc);
    this.save();
    return doc;
  }

  updateDocument(id, updates) {
    const index = this.data.documents.findIndex(d => d.id === id);
    if (index === -1) return null;
    this.data.documents[index] = {
      ...this.data.documents[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    this.save();
    return this.data.documents[index];
  }

  deleteDocument(id) {
    const docIndex = this.data.documents.findIndex(d => d.id === id);
    if (docIndex === -1) return false;

    // Delete associated document
    const deletedDoc = this.data.documents.splice(docIndex, 1)[0];

    // Cascade delete associated chunks
    this.data.chunks = this.data.chunks.filter(c => c.documentId !== id);
    this.save();
    return deletedDoc;
  }

  // --- Chunks ---
  insertChunks(chunks) {
    const createdChunks = chunks.map((chunk, idx) => ({
      id: uuidv4(),
      documentId: chunk.documentId,
      chunkIndex: chunk.chunkIndex ?? idx,
      text: chunk.text,
      pageNumber: chunk.pageNumber || 1,
      embedding: chunk.embedding || [],
      metadata: chunk.metadata || {},
      createdAt: new Date().toISOString()
    }));
    this.data.chunks.push(...createdChunks);
    this.save();
    return createdChunks;
  }

  getChunksByDocumentId(documentId) {
    return this.data.chunks.filter(c => c.documentId === documentId);
  }

  getAllChunks() {
    return this.data.chunks;
  }

  deleteChunksByDocumentId(documentId) {
    this.data.chunks = this.data.chunks.filter(c => c.documentId !== documentId);
    this.save();
  }

  // --- Conversations ---
  getConversationsByUserId(userId) {
    return this.data.conversations
      .filter(c => c.userId === userId)
      .map(conv => {
        const lastMsg = this.data.messages
          .filter(m => m.conversationId === conv.id)
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
        return { ...conv, lastMessage: lastMsg ? lastMsg.content : null };
      })
      .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
  }

  findConversationById(id, userId = null) {
    return this.data.conversations.find(c => c.id === id && (!userId || c.userId === userId));
  }

  createConversation(userId, title = 'New Conversation') {
    const conv = {
      id: uuidv4(),
      userId,
      title,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.data.conversations.push(conv);
    this.save();
    return conv;
  }

  updateConversationTitle(id, title) {
    const conv = this.data.conversations.find(c => c.id === id);
    if (conv) {
      conv.title = title;
      conv.updatedAt = new Date().toISOString();
      this.save();
    }
    return conv;
  }

  deleteConversation(id, userId = null) {
    const index = this.data.conversations.findIndex(c => c.id === id && (!userId || c.userId === userId));
    if (index === -1) return false;
    this.data.conversations.splice(index, 1);
    this.data.messages = this.data.messages.filter(m => m.conversationId !== id);
    this.save();
    return true;
  }

  // --- Messages ---
  getMessagesByConversationId(conversationId) {
    return this.data.messages
      .filter(m => m.conversationId === conversationId)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  }

  createMessage({ conversationId, role, content, sources = [] }) {
    const msg = {
      id: uuidv4(),
      conversationId,
      role,
      content,
      sources,
      createdAt: new Date().toISOString()
    };
    this.data.messages.push(msg);

    // Update conversation updatedAt
    const conv = this.data.conversations.find(c => c.id === conversationId);
    if (conv) {
      conv.updatedAt = new Date().toISOString();
    }

    this.save();
    return msg;
  }

  // --- Stats ---
  getStats() {
    return {
      totalUsers: this.data.users.length,
      totalStudents: this.data.users.filter(u => u.role === 'student').length,
      totalDocuments: this.data.documents.length,
      totalChunks: this.data.chunks.length,
      totalConversations: this.data.conversations.length,
      totalMessages: this.data.messages.length
    };
  }
}

export const db = new Database();
