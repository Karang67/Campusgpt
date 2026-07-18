# CampusGPT — AI-Powered University Knowledge Assistant

CampusGPT is an enterprise-grade, multi-role SaaS knowledge platform for universities. Instead of looking up circulars, timetables, regulations, and course syllabi manually, students, faculty, HODs, admins, and super admins can ask questions in natural language and receive answers sourced directly from university documents.

---

## Key Features

1. **AI Chat (RAG)**: Ask questions in natural language, receive responses sourced from university PDFs/DOCX/TXT/Images, accompanied by confidence scores and source citations (document name, page number, and highlighted excerpt).
2. **Multi-Role RBAC**: 5 distinct roles:
   - **Student**: Ask AI, view study planner, predict attendance, generate notes/questions, track syllabus, view chat history.
   - **Faculty**: Upload PDFs, notes, syllabus, announcements; manage files; view analytics.
   - **HOD**: Approve department files, manage faculty, department analytics, settings, and notices.
   - **Admin**: User and department CRUD, analytics, global settings, audit logs.
   - **Super Admin**: CMS builder, theme builder, feature flags (role & department level), API key manager, logs, maintenance mode.
3. **AI Study Tools**: Custom Notes Generator, Question Paper Generator (MCQs/Long-form answers mapped to Bloom's taxonomy), Resume ATS Score Analyzer, and Placement Assistant.
4. **Voice Assistant**: Whisper STT (Speech-to-Text) voice typing and TTS (Text-to-Speech) audio response playback.
5. **Real-time Notifications**: Driven by Socket.io for immediate notice updates and document approvals.
6. **Audit & Activity History**: Immutable logging of every user login, upload, download, role change, and AI generation.

---

## Technology Stack

- **Frontend**: React 19, Vite, Tailwind CSS, Zustand, React Query, React Router, Recharts, Framer Motion, TipTap Editor, Axios.
- **Backend**: Node.js, Express.js (ESM), Socket.io, Winston.
- **Database / Cache**: MongoDB Atlas, Redis, ChromaDB.
- **AI**: OpenAI (GPT-4o, Embeddings), Whisper API, LangChain.
- **Storage**: Cloudinary.
- **Deployment**: Docker, Docker Compose, Nginx.

---

## Project Structure

```text
CampusGPT/
├── client/              # Vite + React (JSX) Frontend
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── features/    # Module-specific code (auth, chat, dashboard, etc.)
│   │   ├── store/       # Zustand stores
│   │   ├── services/    # API calling client
│   │   └── router/      # Route definition and RBAC guards
├── server/              # Express Node.js Backend
│   ├── src/
│   │   ├── config/      # DB, Redis, Cloudinary configurations
│   │   ├── controllers/ # HTTP controller handlers
│   │   ├── middleware/  # Auth, rate-limiting, error handling
│   │   ├── models/      # Mongoose schemas
│   │   └── routes/      # Express routes
└── docker-compose.yml   # Multi-container local orchestration
```

---

## Installation & Setup

### Prerequisites
- Node.js (v20+)
- MongoDB & Redis
- Docker & Docker Compose
- API Keys: OpenAI, Cloudinary, Gmail SMTP (for OTP)

### Local Configuration
1. Clone the repository and configure environments:
   ```bash
   cp server/.env.example server/.env
   # Add your API keys to server/.env
   ```
2. Start infrastructure via Docker Compose:
   ```bash
   docker-compose up -d mongodb redis chromadb
   ```
3. Run backend server:
   ```bash
   cd server
   npm install --legacy-peer-deps
   npm run dev
   ```
4. Run frontend client:
   ```bash
   cd client
   npm install --legacy-peer-deps
   npm run dev
   ```

---

## Verification
You can check if the servers are running:
- Backend Health Check: `http://localhost:5000/health`
- Frontend UI: `http://localhost:5173`
- Vector Store: `http://localhost:8000`
