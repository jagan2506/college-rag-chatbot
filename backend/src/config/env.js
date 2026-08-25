import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const config = {
  port: process.env.PORT || 5000,
  jwtSecret: process.env.JWT_SECRET || 'college-rag-chatbot-jwt-super-secret-key-2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  
  llmProvider: process.env.LLM_PROVIDER || 'auto',
  llmApiKey: process.env.LLM_API_KEY || process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY || '',
  llmModel: process.env.LLM_MODEL || 'gemini-1.5-flash',
  
  embeddingApiKey: process.env.EMBEDDING_API_KEY || process.env.LLM_API_KEY || process.env.OPENAI_API_KEY || '',
  embeddingModel: process.env.EMBEDDING_MODEL || 'text-embedding-3-small',
  
  vectorDbUrl: process.env.VECTOR_DB_URL || '',
  vectorDbApiKey: process.env.VECTOR_DB_API_KEY || '',
  databaseUrl: process.env.DATABASE_URL || '',
  
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  backendUrl: process.env.BACKEND_URL || 'http://localhost:5000',
  
  similarityThreshold: parseFloat(process.env.SIMILARITY_THRESHOLD || '0.35'),
  topKRetrieval: parseInt(process.env.TOP_K_RETRIEVAL || '4', 10),
  chunkSize: parseInt(process.env.CHUNK_SIZE || '600', 10),
  chunkOverlap: parseInt(process.env.CHUNK_OVERLAP || '90', 10),
  
  defaultAdmin: {
    name: process.env.ADMIN_NAME || 'Campus Administrator',
    email: process.env.ADMIN_EMAIL || 'admin@apex.edu',
    password: process.env.ADMIN_PASSWORD || 'Admin@123456'
  }
};
