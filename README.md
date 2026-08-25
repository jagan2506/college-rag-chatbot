# 🎓 Apex AI — RAG-Based College Campus Chatbot

An enterprise-grade, full-stack **Retrieval-Augmented Generation (RAG)** chatbot designed for colleges and universities. The assistant answers student queries with verified inline document citations and handles out-of-domain questions with strict fallback safeguards, while empowering administrators with comprehensive document lifecycle management.

---

## 📋 15 Must-Have Features Implementation Matrix

| # | Feature | Status | Implementation Details |
|---|---|---|---|
| 1 | **User Authentication** | ✅ Complete | JWT-based auth with `bcryptjs` hashing, Student & Admin roles, protected routes. |
| 2 | **Chat Interface** | ✅ Complete | React UI with auto-scrolling message streams, markdown rendering, and typing states. |
| 3 | **Document Upload** | ✅ Complete | Admin drag & drop file uploader supporting PDF, DOCX, DOC, TXT, MD up to 25MB. |
| 4 | **Document Processing** | ✅ Complete | Text extraction (`pdf-parse`, `mammoth`), 500–800 token chunker with ~15% overlap. |
| 5 | **Embedding Generation** | ✅ Complete | Dense vector embeddings via Google Gemini (`text-embedding-004`) / OpenAI / Local Semantic Vectorizer. |
| 6 | **Vector Database / Semantic Search** | ✅ Complete | Cosine similarity vector search engine with top-k retrieval and threshold scoring. |
| 7 | **RAG Pipeline** | ✅ Complete | Query embedding -> Vector search -> Context augmentation with source metadata -> LLM prompt. |
| 8 | **AI-Generated Answers** | ✅ Complete | LLM answers strictly grounded in retrieved college documents. |
| 9 | **Source/Reference Display** | ✅ Complete | Interactive citation accordion with document title, page numbers, match percentage, and excerpts. |
| 10 | **Unknown Question Handling** | ✅ Complete | Low-similarity detection & prompt grounding fallback: *"I don't have that information in the uploaded college documents..."* |
| 11 | **Chat History / Multi-Turn Context** | ✅ Complete | Persistent conversation sessions in DB, conversation switcher sidebar, multi-turn history memory. |
| 12 | **Admin Document Management** | ✅ Complete | Admin panel with status tracking (`ready`/`processing`/`error`), chunk inspect modal, and cascade deletion. |
| 13 | **Database / Storage Integration** | ✅ Complete | Persistent storage schema for Users, Documents, Chunks, Conversations, and Messages. |
| 14 | **Frontend–Backend Integration** | ✅ Complete | Full REST API integration with error handling, toast alerts, and responsive UI. |
| 15 | **Deployed Application Config** | ✅ Complete | Production configs ready: `vercel.json` (frontend) & `render.yaml` (backend). |

---

## 🏗️ Architecture & RAG Pipeline Flow

```
College Documents (PDF / DOCX / TXT)
        │
        ▼
   Text Extraction (pdf-parse / mammoth)
        │
        ▼
   Chunking (500–800 tokens, ~15% overlap, page metadata)
        │
        ▼
   Embedding Generation (Gemini text-embedding-004 / OpenAI text-embedding-3-small / Local 384d)
        │
        ▼
   Vector Database (stores chunk vector + doc metadata + page refs)
        │
        ▼
   Similarity Search (Cosine Similarity top-k search with similarity threshold)
        │
        ▼
   Context Assembly + Grounded Prompt
        │
        ▼
   LLM Generation ────► Grounded Answer + Cited Document Sources
        │
        ▼ (If no relevant info found)
   Fallback: "I don't have that information in the uploaded college documents..."
```

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, Vanilla CSS Design System (Glassmorphism, Dark Mode, Lucide Icons, React Markdown, Remark-GFM).
- **Backend**: Node.js, Express.js (ES Modules).
- **Authentication**: JSON Web Tokens (`jsonwebtoken`), `bcryptjs`.
- **Document Parsers**: `pdf-parse` (PDF), `mammoth` (DOCX/DOC), Node File System (TXT/MD).
- **Vector Search Engine**: Exact Cosine Similarity Vector Storage with multi-provider embedding generation.
- **LLM Providers**: Google Gemini API (`gemini-1.5-flash`), OpenAI API (`gpt-4o-mini`), and built-in contextual fallback synthesizer.
- **Deployment**: Vercel (Frontend), Render (Backend).

---

## 🚀 Quick Start (Local Setup)

### 1. Prerequisites
- Node.js 18+ (Node 20 or 24 recommended)
- npm 9+

### 2. Clone and Install Dependencies
```bash
git clone https://github.com/JAGANRAJ/college-rag-chatbot.git
cd college-rag-chatbot

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` in both folders:
```bash
# In backend/
cp .env.example .env

# In frontend/
cp .env.example .env
```

*(Optional)* To use live Gemini or OpenAI generation, set your API key in `backend/.env`:
```ini
LLM_API_KEY=your_gemini_or_openai_api_key_here
LLM_PROVIDER=gemini # or 'openai'
```
> *Note: The system includes a high-accuracy built-in semantic vectorizer and context synthesizer, so it works out of the box even without external API keys!*

### 4. Start the Application
Open two terminal windows:

**Terminal 1 (Backend):**
```bash
cd backend
npm run dev
```
*Backend runs on `http://localhost:5000` and automatically seeds sample college documents (Attendance Rules, Admissions Policy, Campus Housing).*

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```
*Frontend runs on `http://localhost:5173`.*

---

## 🔑 Demo Logins

| Role | Email | Password |
|---|---|---|
| **Administrator** | `admin@apex.edu` | `Admin@123456` |
| **Student** | *(Click "⚡ 1-Click Fill Student" in login modal or register any email)* | `Student@123` |

---

## 📡 REST API Reference

### Authentication
- `POST /api/auth/signup` - Register student or admin account
- `POST /api/auth/login` - Authenticate and receive JWT token
- `GET /api/auth/me` - Get profile of authenticated user
- `POST /api/auth/logout` - Invalidate session

### Document Management (Admin Protected)
- `GET /api/documents` - List all indexed documents with chunk count
- `GET /api/documents/:id` - Get document details and inspect vector chunks
- `POST /api/documents` - Upload new document (`multipart/form-data`) -> extract -> chunk -> embed -> store
- `PUT /api/documents/:id` - Update document title
- `DELETE /api/documents/:id` - Cascade delete document and associated vector embeddings

### Chat & RAG Pipeline
- `POST /api/chat/message` - Send question -> vector search -> LLM grounded answer + sources
- `GET /api/chat/conversations` - List user past conversations
- `POST /api/chat/conversations` - Start new conversation thread
- `GET /api/chat/conversations/:id` - Retrieve full message history
- `DELETE /api/chat/conversations/:id` - Delete conversation thread

### Admin Metrics
- `GET /api/admin/stats` - Total users, documents, vector chunks, and queries processed

---

## ☁️ Deployment Instructions

### 1. Backend on Render
1. Push this repository to your GitHub account.
2. Sign in to [Render Dashboard](https://dashboard.render.com/) and click **New + > Web Service**.
3. Connect your repository.
4. Set the following settings:
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node src/server.js`
5. Under **Environment Variables**, add:
   - `NODE_ENV`: `production`
   - `JWT_SECRET`: `your_random_secret_string`
   - `LLM_API_KEY`: `your_gemini_or_openai_key`
   - `FRONTEND_URL`: `https://your-frontend.vercel.app`
6. Deploy! Render will give you a public URL (e.g., `https://college-rag-backend.onrender.com`).

### 2. Frontend on Vercel
1. Sign in to [Vercel](https://vercel.com/) and click **Add New > Project**.
2. Select your repository.
3. Configure the project settings:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Under **Environment Variables**, add:
   - `VITE_API_URL`: `https://college-rag-backend.onrender.com/api` (your Render backend URL)
5. Click **Deploy**. Vercel will build and launch the single-page application.

---

## 📄 License
MIT License © 2026 JAGANRAJ.
