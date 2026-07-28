# CampusGPT — Complete Application Documentation

> **Version:** 1.0.0 | **Stack:** React 19 + Node.js/Express 5 + MongoDB + ChromaDB + OpenAI GPT-4o

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Architecture Overview](#2-architecture-overview)
3. [Technology Stack](#3-technology-stack)
4. [Project Structure](#4-project-structure)
5. [User Roles & Permissions](#5-user-roles--permissions)
6. [Authentication System](#6-authentication-system)
7. [AI & RAG Engine](#7-ai--rag-engine)
8. [Backend — Server](#8-backend--server)
   - [API Routes Reference](#api-routes-reference)
   - [Database Models](#database-models)
   - [Middleware](#middleware)
   - [Services](#services)
   - [Socket.io (Real-time)](#socketio-real-time)
9. [Frontend — Client](#9-frontend--client)
   - [Application Routing](#application-routing)
   - [State Management](#state-management)
   - [Feature Pages](#feature-pages)
   - [Public Pages](#public-pages)
10. [Data Flow Diagrams](#10-data-flow-diagrams)
11. [Environment Variables](#11-environment-variables)
12. [Docker & Deployment](#12-docker--deployment)
13. [Security Practices](#13-security-practices)
14. [Feature Summary by Role](#14-feature-summary-by-role)

---

## 1. Project Overview

**CampusGPT** is a full-stack, AI-powered campus management and academic assistance platform built for universities. It leverages **GPT-4o** combined with **Retrieval-Augmented Generation (RAG)** to give students, faculty, and administrators an intelligent assistant that understands their own institution's documents, syllabi, notices, and academic data.

### Core Mission

- Give every student a personal AI academic assistant grounded in real university content
- Automate repetitive administrative tasks for faculty and HODs
- Provide admins with full-platform observability via analytics and audit logs
- Enable secure, role-based access across 5 distinct user tiers

### Key Capabilities

| Capability | Description |
|---|---|
| 🤖 AI Chat (RAG) | GPT-4o chat grounded in uploaded university documents |
| 📄 PDF Chat | Chat directly with any uploaded PDF |
| 📚 Notes Generator | AI-generated structured academic notes |
| 🗓️ Study Planner | Day-by-day AI exam study schedules |
| 📊 Attendance Advisor | AI-calculated attendance margin & advice |
| 💼 Placement Assistant | ATS resume analyzer with AI scoring |
| 🔔 Notifications | Real-time push notifications via Socket.io |
| 🏛️ HOD Dashboard | Full department management panel |
| 🔐 Audit Logs | Complete action history for compliance |
| 📈 Analytics | Usage, AI, document, and user analytics |

---

## 2. Architecture Overview

```
┌──────────────────────────────────────────────────────┐
│                     CLIENT (React 19)                │
│   Vite + TailwindCSS + Redux Toolkit + Zustand       │
│   React Router v6 · Framer Motion · Recharts         │
│   Socket.io Client · Axios · React Hot Toast         │
└─────────────────────┬────────────────────────────────┘
                      │ HTTPS + WebSocket
┌─────────────────────▼────────────────────────────────┐
│               SERVER (Node.js / Express 5)           │
│   REST API + Server-Sent Events (SSE) + Socket.io    │
│   JWT Auth · Rate Limiting · Helmet · CORS           │
│   Multer (File Uploads) · Joi Validation             │
└───┬───────────────────┬────────────────┬─────────────┘
    │                   │                │
┌───▼───┐         ┌─────▼────┐    ┌─────▼────────────┐
│MongoDB│         │  Redis   │    │   ChromaDB        │
│ (Main │         │ (Cache / │    │ (Vector DB for    │
│  DB)  │         │  Sessions│    │  RAG embeddings)  │
└───────┘         └──────────┘    └──────────────────┘
    │                                       │
┌───▼───────────────────────────────────────▼─────────┐
│              External Services                       │
│   OpenAI GPT-4o (Chat + Embeddings + Analysis)      │
│   Cloudinary (Document & Avatar Storage)            │
│   Nodemailer / SMTP (Transactional Emails)          │
└─────────────────────────────────────────────────────┘
```

---

## 3. Technology Stack

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Node.js | LTS | Runtime |
| Express.js | ^5.2.1 | Web framework |
| MongoDB | 6.0 (Docker) | Primary database |
| Mongoose | ^9.7.3 | ODM |
| Redis | 7.0 (Docker) | Caching & session store |
| ChromaDB | latest | Vector database for RAG |
| Socket.io | ^4.8.3 | Real-time WebSocket |
| OpenAI SDK | ^6.46.0 | GPT-4o API |
| LangChain | ^1.5.3 | RAG orchestration |
| bcryptjs | ^3.0.3 | Password hashing |
| jsonwebtoken | ^9.0.3 | JWT auth |
| Multer | ^2.2.0 | File upload |
| pdf-parse | ^2.4.5 | PDF text extraction |
| mammoth | ^1.12.0 | DOCX text extraction |
| Cloudinary SDK | ^2.10.0 | Cloud file storage |
| Nodemailer | ^9.0.3 | Email sending |
| Helmet | ^8.2.0 | HTTP security headers |
| express-rate-limit | ^8.5.2 | Rate limiting |
| Joi | ^18.2.3 | Input validation |
| Winston | ^3.19.0 | Logging |
| Morgan | ^1.11.0 | HTTP request logging |

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React | ^19.2.7 | UI framework |
| Vite | ^5.4.11 | Build tool & dev server |
| TailwindCSS | ^3.4.17 | Utility CSS |
| Redux Toolkit | ^2.12.0 | Global state (auth) |
| Zustand | ^5.0.14 | Local feature state |
| React Router DOM | ^6.28.0 | Client-side routing |
| Axios | ^1.18.1 | HTTP client |
| Socket.io Client | ^4.8.3 | WebSocket client |
| Framer Motion | ^11.18.2 | Animations |
| Recharts | ^2.15.4 | Analytics charts |
| Lucide React | ^1.23.0 | Icons |
| React Hot Toast | ^2.6.0 | Toast notifications |

---

## 4. Project Structure

```
CampusGPT/
├── docker-compose.yml          # Full-stack Docker orchestration
├── client/                     # React frontend (Vite)
│   ├── src/
│   │   ├── App.jsx             # Root component
│   │   ├── main.jsx            # React entry point
│   │   ├── index.css           # Global styles
│   │   ├── router/
│   │   │   ├── AppRouter.jsx   # All route definitions
│   │   │   └── ProtectedRoute.jsx
│   │   ├── store/              # Zustand state stores
│   │   │   ├── authStore.js
│   │   │   ├── chatStore.js
│   │   │   ├── documentStore.js
│   │   │   ├── notificationStore.js
│   │   │   └── settingsStore.js
│   │   ├── features/           # Feature-sliced pages
│   │   │   ├── landing/        # Landing page
│   │   │   ├── auth/           # Login, Register, OTP, Reset Password
│   │   │   ├── dashboard/      # Role-based dashboards (5 roles)
│   │   │   ├── chat/           # AI Chat + PDF Chat
│   │   │   ├── documents/      # Document list & viewer
│   │   │   ├── attendance/     # Attendance Advisor
│   │   │   ├── placement/      # Placement Assistant
│   │   │   ├── planner/        # AI Study Planner
│   │   │   ├── analytics/      # AI Analytics
│   │   │   ├── notifications/  # Notification Center
│   │   │   ├── profile/        # User Profile & Settings
│   │   │   ├── search/         # Global Search
│   │   │   ├── admin/          # User Management & Audit Logs
│   │   │   └── public/         # Public marketing pages (12 pages)
│   │   ├── components/
│   │   │   └── layout/         # DashboardShell, PublicLayout
│   │   ├── services/           # Axios API service layer
│   │   └── lib/                # Utilities
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── Dockerfile
│   └── nginx.conf
│
└── server/                     # Node.js backend
    ├── src/
    │   ├── server.js           # Server entry point
    │   ├── app.js              # Express app setup
    │   ├── config/
    │   │   ├── db.js           # MongoDB connection
    │   │   ├── redis.js        # Redis connection
    │   │   └── cloudinary.js   # Cloudinary config
    │   ├── routes/             # 13 route files
    │   ├── controllers/        # 13 controller files
    │   ├── services/           # AI, RAG, Auth, Email services
    │   ├── models/             # 14 Mongoose models
    │   ├── middleware/         # Auth, validation, error handling
    │   ├── socket/             # Socket.io setup
    │   ├── validators/         # Joi validation schemas
    │   └── utils/              # Logger, AppError, seed script
    ├── package.json
    └── Dockerfile
```

---

## 5. User Roles & Permissions

CampusGPT has a strict **5-tier role hierarchy** enforced on both the server (middleware) and client (ProtectedRoute):

```
super_admin  ←─ Highest privilege
    │
  admin
    │
  hod  (Head of Department)
    │
faculty
    │
student       ←─ Lowest privilege
```

### Role Capabilities

| Feature | Student | Faculty | HOD | Admin | Super Admin |
|---|:---:|:---:|:---:|:---:|:---:|
| AI Chat | ✅ | ✅ | ✅ | ✅ | ✅ |
| PDF Chat | ✅ | ✅ | ✅ | ✅ | ✅ |
| Study Planner | ✅ | ✅ | ✅ | ✅ | ✅ |
| Attendance Advisor | ✅ | ✅ | ✅ | ✅ | ✅ |
| Placement Assistant | ✅ | ✅ | ✅ | ✅ | ✅ |
| Upload Documents | ❌ | ✅ | ✅ | ✅ | ✅ |
| Approve/Reject Documents | ❌ | ❌ | ✅ | ✅ | ✅ |
| Manage Faculty | ❌ | ❌ | ✅ | ✅ | ✅ |
| Manage Courses/Subjects | ❌ | ❌ | ✅ | ✅ | ✅ |
| Manage Timetable | ❌ | ❌ | ✅ | ✅ | ✅ |
| Post Notices | ❌ | ❌ | ✅ | ✅ | ✅ |
| View AI Analytics | ❌ | ✅ | ✅ | ✅ | ✅ |
| User Management | ❌ | ❌ | ❌ | ✅ | ✅ |
| Audit Logs | ❌ | ❌ | ✅ | ✅ | ✅ |
| Trigger RAG Reindex | ❌ | ❌ | ✅ | ✅ | ✅ |
| System Health | ❌ | ❌ | ❌ | ❌ | ✅ |
| Feature Flags | ❌ | ❌ | ❌ | ❌ | ✅ |
| Maintenance Mode | ❌ | ❌ | ❌ | ❌ | ✅ |
| Role Permissions | ❌ | ❌ | ❌ | ❌ | ✅ |

---

## 6. Authentication System

### Flow

```
Register → (Email already verified by default) → Login
         ↓
    Access Token (JWT, 15min) + Refresh Token (JWT, 7d)
         ↓
    Stored as HttpOnly Cookies (secure in production)
         ↓
    Auto-refresh on expiry via /api/v1/auth/refresh-token
```

### Security Features

- **Password Hashing**: bcryptjs with 12 salt rounds
- **Account Lockout**: After 5 failed login attempts → 30-minute lock
- **Token Rotation**: Refresh tokens are rotated on each use (reuse detection)
- **HttpOnly Cookies**: Access & refresh tokens stored in HttpOnly cookies (not localStorage)
- **Password Reset**: Cryptographically secure SHA-256 hashed token, 1-hour expiry
- **Session Tracking**: Up to 5 concurrent sessions tracked per user
- **Audit Logging**: Every login/logout/password change is logged

### Auth Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/v1/auth/register` | None | Register a new user |
| POST | `/api/v1/auth/login` | None | Login |
| POST | `/api/v1/auth/logout` | 🔒 JWT | Logout (clears tokens) |
| POST | `/api/v1/auth/refresh-token` | Cookie | Rotate refresh token |
| POST | `/api/v1/auth/forgot-password` | None | Send reset email |
| POST | `/api/v1/auth/reset-password` | Token | Reset with email token |
| GET | `/api/v1/auth/me` | 🔒 JWT | Get current user |
| PUT | `/api/v1/auth/me` | 🔒 JWT | Update profile |

### Rate Limiting

- **Auth routes**: 20 requests per 15 minutes
- **Global**: 500 requests per 15 minutes

---

## 7. AI & RAG Engine

### Overview

CampusGPT uses a **Retrieval-Augmented Generation (RAG)** pipeline to answer questions with university-specific context.

### RAG Pipeline

```
Document Upload
      ↓
Text Extraction (pdf-parse / mammoth / plain text)
      ↓
Chunking (800 chars, 150 overlap, RecursiveCharacterTextSplitter)
      ↓
Embedding (OpenAI text-embedding-3-small, batched 512)
      ↓
Storage:
  ├── MongoDB (DocumentChunk model) — always available
  └── ChromaDB (vector DB) — primary search target
      ↓
At Query Time:
  Query → Embed → Similarity Search in ChromaDB
             ↓ (fallback if ChromaDB unavailable)
         MongoDB Cosine Similarity
             ↓ (fallback if embeddings fail)
         Keyword Search (regex)
      ↓
Top-K chunks injected into GPT-4o system prompt
      ↓
Streaming SSE response to client
```

### AI Features

#### 1. RAG Chat (Streaming)
- Model: `gpt-4o`
- Streams via **Server-Sent Events (SSE)**
- Sends citations metadata before content
- Falls back to a **Smart Knowledge Engine** (no OpenAI needed) when API is unavailable

#### 2. Notes Generator
- Model: `gpt-4o`, `temperature: 0.4`
- Generates structured notes: Overview → Key Concepts → Definitions → Examples → Summary → Exam Questions
- Markdown-formatted output

#### 3. Question Paper Generator
- Model: `gpt-4o`, `temperature: 0.5`
- Mix of 2-mark, 5-mark, and 10-mark questions
- Configurable subject, difficulty, count

#### 4. Study Plan Generator
- Model: `gpt-4o`, `temperature: 0.3`, `response_format: json_object`
- Returns JSON schedule: `[{ date, subject, topic, duration, priority }]`
- Considers days until exam, daily study hours, subject weightage

#### 5. Resume Analyzer (ATS)
- Model: `gpt-4o`, `temperature: 0.2`, `response_format: json_object`
- Returns: `overallScore`, `atsScore`, `strengths`, `weaknesses`, `missingSkills`, `recommendations`, `keywordsFound`, `keywordsMissing`, `interviewQuestions`, `summary`
- **Smart fallback**: Local keyword-based scoring when OpenAI is unavailable (role-aware keyword maps)

#### 6. Attendance Advisor
- Calculates current %, classes needed for 75%, safe absences
- GPT-4o generates personalized advice text

#### 7. Document Summarizer
- Truncates to 8000 chars for token safety
- Returns structured summary with key points

#### 8. PDF Chat
- Direct document-scoped chat (filters RAG search to specific documentId)

---

## 8. Backend — Server

### Server Startup Sequence

```
1. Connect MongoDB
2. Connect Redis (non-fatal — app continues without it)
3. Configure Cloudinary
4. Create HTTP server
5. Initialize Socket.io
6. Start listening on PORT (default: 5000)
```

### API Routes Reference

All routes are prefixed with `/api/v1/`

#### Authentication — `/auth`
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/register` | None | Register user |
| POST | `/login` | None | Login |
| POST | `/logout` | JWT | Logout |
| POST | `/refresh-token` | Cookie | Refresh token |
| POST | `/forgot-password` | None | Request reset email |
| POST | `/reset-password` | Token | Reset password |
| GET | `/me` | JWT | Get current user |
| PUT | `/me` | JWT | Update profile |

#### Users — `/users`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | JWT | Get users |
| GET | `/:id` | JWT | Get user by ID |
| PATCH | `/:id` | JWT | Update user |
| DELETE | `/:id` | JWT | Delete user |

#### Departments — `/departments`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | JWT | List departments |
| POST | `/` | JWT | Create department |
| GET | `/:id` | JWT | Get department |
| PUT | `/:id` | JWT | Update department |
| DELETE | `/:id` | JWT | Delete department |

#### Documents — `/documents`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | JWT | List documents |
| POST | `/` | Faculty+ | Upload document |
| GET | `/:id` | JWT | Get document |
| PUT | `/:id` | Faculty+ | Update document |
| DELETE | `/:id` | Faculty+ | Delete document |
| GET | `/:id/download` | JWT | Download document |
| POST | `/:id/process` | Admin+ | Trigger RAG processing |
| PATCH | `/:id/approve` | HOD+ | Approve document |
| PATCH | `/:id/reject` | HOD+ | Reject document |

**Upload limit**: 100 MB  
**Allowed types**: PDF, DOCX, DOC, TXT, PPT, PPTX, JPEG, PNG, WEBP

#### AI — `/ai`
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/notes` | JWT | Generate notes |
| POST | `/questions` | JWT | Generate question paper |
| POST | `/study-plan` | JWT | Generate study plan |
| GET | `/study-plans` | JWT | Get my study plans |
| DELETE | `/study-plans/:id` | JWT | Delete study plan |
| POST | `/attendance` | JWT | Attendance prediction & advice |
| GET | `/attendance` | JWT | Get my attendance records |
| POST | `/resume` | JWT | Analyze resume (file upload) |
| POST | `/summarize` | JWT | Summarize document text |
| POST | `/flashcards` | JWT | Generate flashcards |
| POST | `/notice` | JWT | Analyze a notice |
| POST | `/syllabus` | JWT | Track syllabus coverage |
| POST | `/tts` | JWT | Text-to-speech |

#### Chat — `/chat`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/sessions` | JWT | Get chat sessions |
| POST | `/sessions` | JWT | Create new session |
| GET | `/sessions/:id` | JWT | Get session messages |
| DELETE | `/sessions/:id` | JWT | Delete session |
| POST | `/sessions/:id/stream` | JWT | SSE streaming chat |
| POST | `/sessions/:id/pdf-chat` | JWT | PDF-scoped chat stream |

#### Notifications — `/notifications`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | JWT | Get my notifications |
| PATCH | `/:id/read` | JWT | Mark as read |
| DELETE | `/:id` | JWT | Delete notification |

#### Analytics — `/analytics`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/dashboard` | JWT | Dashboard analytics |
| GET | `/overview` | Admin+ | Overall analytics |
| GET | `/ai-usage` | Faculty+ | AI usage stats |
| GET | `/documents` | Faculty+ | Document analytics |
| GET | `/users` | Admin+ | User analytics |
| GET | `/department/:id` | JWT | Department analytics |

#### Admin — `/admin`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/users` | Admin+ | All users |
| POST | `/users` | Admin+ | Create user |
| PATCH | `/users/:id` | Admin+ | Update user |
| DELETE | `/users/:id` | Admin+ | Delete user |
| PATCH | `/users/:id/role` | Admin+ | Change role |
| PATCH | `/users/:id/status` | Admin+ | Toggle active status |

#### HOD — `/hod`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/dashboard-stats` | HOD+ | Dashboard statistics |
| GET | `/faculty` | HOD+ | List faculty |
| POST | `/faculty` | HOD+ | Add faculty |
| PUT | `/faculty/:id` | HOD+ | Update faculty |
| DELETE | `/faculty/:id` | HOD+ | Remove faculty |
| GET | `/students` | HOD+ | List students |
| GET | `/students/:id` | HOD+ | Student profile |
| GET | `/academics` | HOD+ | Courses, subjects, timetable |
| POST | `/academics/courses` | HOD+ | Create course |
| PUT | `/academics/courses/:id` | HOD+ | Update course |
| POST | `/academics/subjects` | HOD+ | Create subject |
| PUT | `/academics/subjects/:id` | HOD+ | Update subject |
| POST | `/academics/timetable` | HOD+ | Create/update timetable |
| POST | `/academics/notices` | HOD+ | Post notice |
| GET | `/vector-status` | HOD+ | ChromaDB status |
| POST | `/reindex` | HOD+ | Re-trigger RAG indexing |
| GET | `/analytics/ai` | HOD+ | Department AI analytics |
| GET | `/reports` | HOD+ | Generate report |
| GET | `/settings` | HOD+ | Department settings |
| PUT | `/settings` | HOD+ | Update settings |
| GET | `/audit-logs` | HOD+ | Department audit logs |

#### Super Admin — `/superadmin`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/health` | Super Admin | System health |
| POST | `/maintenance` | Super Admin | Toggle maintenance mode |
| GET | `/logs` | Super Admin | System logs |
| GET | `/features` | Super Admin | Feature flags |
| PUT | `/features/:id` | Super Admin | Update feature flag |
| PATCH | `/features/:id/toggle` | Super Admin | Toggle feature flag |
| GET | `/api-keys` | Super Admin | List API keys |
| POST | `/api-keys` | Super Admin | Create API key |
| DELETE | `/api-keys/:id` | Super Admin | Delete API key |
| GET | `/themes` | Super Admin | List themes |
| POST | `/themes` | Super Admin | Create theme |
| PATCH | `/themes/:id/activate` | Super Admin | Activate theme |
| GET | `/audit` | Super Admin | Full audit log |
| GET | `/permissions` | Super Admin | Role permissions |
| PUT | `/permissions/:role` | Super Admin | Update role permissions |

#### Search — `/search`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | JWT | Global search |

#### Audit — `/audit`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | Admin+ | Get audit logs |

---

### Database Models

#### User
```
name, email, password (hashed), role, department (ref),
rollNumber, employeeId, phone, avatar, semester, batch,
isEmailVerified, otp, otpExpiry,
isActive, isLocked, lockUntil, failedLoginAttempts,
refreshTokens[], sessions[], passwordResetToken, passwordResetExpiry, passwordChangedAt,
preferences: { theme, language, notifications: { email, push } },
lastLogin, lastActive
```
**Indexes**: role, department  
**Methods**: `comparePassword()`, `isAccountLocked()`, `incrementFailedAttempts()`, `resetFailedAttempts()`, `toPublicJSON()`

#### Document
```
title, description, type (pdf|docx|txt|ppt|pptx|image|other),
category (syllabus|notes|circular|timetable|question_paper|regulation|notice|other),
url (Cloudinary), publicId, fileSize, mimeType,
uploadedBy (ref User), department (ref Department),
visibility (public|department|faculty|admin), targetRoles[],
tags[], subject, semester, academicYear,
status (pending|approved|rejected), approvedBy (ref User), approvedAt, rejectionReason,
isProcessed, processingStatus (not_started|processing|completed|failed), processingError, processedAt, chunkCount,
version, previousVersions[],
downloadCount, viewCount, isDeleted, deletedAt
```
**Indexes**: department+status, uploadedBy, category, tags, isDeleted, full-text (title+description+tags)

#### DocumentChunk *(RAG Storage)*
```
document (ref Document), content (text chunk),
embedding (number[] — 1536-dim OpenAI vector),
chunkIndex, chromaId,
metadata: { documentTitle, department, subject, academicYear, category }
```

#### ChatSession
```
user (ref User), title,
messages[]: { role, content, citations[], audioUrl, isVoice, tokens, model, processingTime },
context: { department, subject, semester },
model, totalTokens, isArchived, isPinned, lastMessageAt, messageCount
```
**Indexes**: user+updatedAt, user+isArchived

#### StudyPlan
```
student (ref User), title,
subjects[]: { name, totalTopics, completedTopics, weightage },
examDate, startDate,
schedule[]: { subject, topic, date, duration, completed, priority },
dailyStudyHours, aiGenerated, generationPrompt, isActive
```

#### Notification
```
user (ref User), type (document_approved|document_rejected|announcement|chat_reply|system|password_changed|login_alert|account_locked),
title, message, isRead, readAt, metadata, link
```

#### AuditLog
```
user (ref User), userEmail, userRole,
action (login|logout|register|upload|delete|download|update|role_change|ai_chat|ai_generate|document_approve|...),
resource, resourceId, details, ip, userAgent,
status (success|failure), errorMessage
```
**Indexes**: user+createdAt, action+createdAt, createdAt

#### AttendanceRecord
```
student (ref User), department (ref Department), subject,
presentClasses, absentClasses, totalClasses,
percentage, semester, academicYear, lastUpdated
```

#### Department
```
name, code, description, hod (ref User),
isActive, totalStudents, totalFaculty
```

#### Course
```
name, code, department (ref Department), semester,
credits, description, subjects[] (ref Subject)
```

#### Subject
```
name, code, department (ref Department), course (ref Course),
semester, faculty (ref User), totalClasses, description
```

#### Timetable
```
department (ref Department), semester, academicYear,
slots[]: { day, startTime, endTime, subject (ref Subject), faculty (ref User), room }
```

#### Notice
```
title, content, department (ref Department), postedBy (ref User),
targetRoles[], isPublished, expiresAt
```

#### FeatureFlag
```
name, key, description, isEnabled,
rolloutPercentage, targetRoles[], updatedBy (ref User)
```

---

### Middleware

#### `auth.js` — Authentication & Authorization
- **`protect`**: Verifies JWT from `Authorization: Bearer` header or `accessToken` cookie
- **`authorize(...roles)`**: Checks user role against allowed roles list
- **`superAdminOnly`**: `super_admin` only
- **`adminOrAbove`**: `admin`, `super_admin`
- **`hodOrAbove`**: `hod`, `admin`, `super_admin`
- **`facultyOrAbove`**: `faculty`, `hod`, `admin`, `super_admin`

#### `validate.js` — Joi Validation
- Wraps Joi schemas and returns 400 with validation errors

#### `errorHandler.js` — Global Error Handler
- Catches `AppError` (operational) and unhandled errors
- Returns consistent `{ success: false, message, ... }` JSON

#### `notFound.js` — 404 Handler
- Catches undefined routes

---

### Services

#### `auth.service.js`
Functions: `registerUser`, `verifyOTP`, `resendOTP`, `loginUser`, `refreshAccessToken`, `logoutUser`, `forgotPassword`, `resetPassword`, `generateAccessToken`, `generateRefreshToken`, `setAuthCookies`, `clearAuthCookies`

#### `ai.service.js`
Functions: `streamRAGResponse`, `generateNotesAI`, `generateQuestionsAI`, `generateStudyPlanAI`, `summarizeDocumentAI`, `analyzeResumeAI`, `generateAttendanceAdvice`

#### `rag.service.js`
Functions: `extractText`, `chunkText`, `generateEmbeddings`, `processDocument`, `semanticSearch`, `keywordSearch`

#### `email.service.js`
Functions: `sendOTPEmail`, `sendPasswordResetEmail` (Nodemailer / Gmail SMTP)

---

### Socket.io Real-time

The Socket.io server authenticates every connection using JWT and places each client into targeted rooms:

| Room | Pattern | Used for |
|---|---|---|
| Personal | `user:{userId}` | Direct notifications |
| Role | `role:{roleName}` | Role-wide broadcasts |
| Department | `dept:{deptId}` | Department announcements |

**Emit helpers**:
- `emitToUser(userId, event, data)` — target a specific user
- `emitToRole(role, event, data)` — broadcast to a role
- `emitToDepartment(deptId, event, data)` — broadcast to a department
- `broadcast(event, data)` — emit to all connected clients

---

## 9. Frontend — Client

### Application Routing

#### Public Routes (no auth required)
| Path | Component | Description |
|---|---|---|
| `/` | `LandingPage` | Marketing landing page |
| `/login` | `LoginPage` | Login |
| `/register` | `RegisterPage` | Registration |
| `/forgot-password` | `ForgotPasswordPage` | Forgot password |
| `/reset-password` | `ResetPasswordPage` | Reset password |
| `/features` | `FeaturesPage` | Feature showcase |
| `/how-it-works` | `HowItWorksPage` | Process explanation |
| `/roles` | `RolesPage` | Role descriptions |
| `/pricing` | `PricingPage` | Pricing plans |
| `/faq` | `FAQPage` | FAQ accordion |
| `/about` | `AboutPage` | About the team |
| `/careers` | `CareersPage` | Job openings |
| `/contact` | `ContactPage` | Contact form |
| `/privacy` | `PrivacyPage` | Privacy policy |
| `/terms` | `TermsPage` | Terms of service |
| `/cookies` | `CookiePolicyPage` | Cookie policy |
| `/security` | `SecurityPage` | Security information |

#### Protected Routes (require login, inside `DashboardShell`)
| Path | Component | Roles |
|---|---|---|
| `/dashboard` | `DashboardRedirect` | All (redirects to role page) |
| `/student` | `StudentDashboard` | student |
| `/faculty` | `FacultyDashboard` | faculty |
| `/hod` | `HodDashboard` | hod |
| `/admin` | `AdminDashboard` | admin, super_admin |
| `/super-admin` | `SuperAdminDashboard` | super_admin |
| `/chat` | `AIChat` | All |
| `/pdf-chat` | `PDFChat` | All |
| `/documents` | `DocumentList` | All |
| `/attendance` | `AttendanceAdvisor` | All |
| `/placement` | `PlacementAssistant` | All |
| `/planner` | `StudyPlanner` | All |
| `/analytics` | `AIAnalytics` | All |
| `/search` | `SearchPage` | All |
| `/profile` | `UserProfile` | All |
| `/settings` | `SettingsPage` | All |
| `/notifications` | `NotificationCenter` | All |
| `/admin/users` | `UserManagement` | admin, super_admin |
| `/audit-logs` | `AuditLogs` | admin, super_admin |

### State Management

CampusGPT uses **Zustand** for all state stores (no Redux):

| Store | File | Manages |
|---|---|---|
| Auth | `authStore.js` | User, JWT tokens, login state |
| Chat | `chatStore.js` | Chat sessions, messages |
| Document | `documentStore.js` | Document list, upload state |
| Notification | `notificationStore.js` | Notifications, unread count |
| Settings | `settingsStore.js` | Theme, language, preferences |

### Feature Pages

#### AI Chat (`/chat`)
- Full RAG-powered chat with streaming SSE
- Sidebar with chat history (pinned, archived)
- Citations panel showing source documents
- Markdown rendering with code blocks
- Session management (create, archive, delete, pin)

#### PDF Chat (`/pdf-chat`)
- Select a document from the library
- Chat with that document specifically (filtered RAG)
- Inline document preview

#### Document List (`/documents`)
- Browse & search all department documents
- Filter by category, status, type
- Upload documents (faculty+)
- Approve/reject workflow (HOD+)
- Download documents

#### Attendance Advisor (`/attendance`)
- Input: attended classes, absent classes, remaining classes
- Output: current %, classes needed for 75%, safe absences
- AI-generated personalized advice

#### Placement Assistant (`/placement`)
- Upload resume PDF
- Target role selection
- ATS score breakdown (0-100)
- Strengths, weaknesses, missing skills
- AI-generated interview questions

#### Study Planner (`/planner`)
- Add subjects with weightage
- Set exam date and daily study hours
- AI generates day-by-day schedule
- Save and manage multiple plans

#### AI Analytics (`/analytics`)
- Charts powered by Recharts
- AI usage trends, document stats, user activity
- Dashboard summary cards

#### HOD Dashboard (`/hod`)
- Faculty management (CRUD)
- Student roster with profiles
- Academic management (courses, subjects, timetable)
- Notice creation
- AI knowledge base status & re-indexing
- Department audit logs
- Report generation

#### Admin Dashboard (`/admin`)
- Platform-wide statistics
- Quick access to user management and audit logs

#### Super Admin Dashboard (`/super-admin`)
- System health monitoring
- Feature flags control
- Maintenance mode toggle
- Role permissions management
- API keys management
- Theme management

#### User Management (`/admin/users`)
- Search, filter, paginate users
- Change roles, activate/deactivate accounts
- Create new users

#### Audit Logs (`/audit-logs`)
- View all audit events
- Filter by action, user, date range

### Public Pages

12 marketing/legal pages built with `PublicLayout` and `Framer Motion` animations:

| Page | Content |
|---|---|
| **FeaturesPage** | Feature showcase with icons and descriptions |
| **HowItWorksPage** | Step-by-step process with diagrams |
| **RolesPage** | Cards for each of the 5 roles |
| **PricingPage** | Free, Pro, Institution pricing tiers |
| **FAQPage** | Expandable FAQ accordion |
| **AboutPage** | Team, mission, values |
| **CareersPage** | Open positions |
| **ContactPage** | Contact form |
| **PrivacyPage** | Privacy policy |
| **TermsPage** | Terms of service |
| **CookiePolicyPage** | Cookie usage explanation |
| **SecurityPage** | Security practices |

---

## 10. Data Flow Diagrams

### AI Chat Flow

```
User types question
      ↓
POST /api/v1/chat/sessions/:id/stream
      ↓
semanticSearch(question) → ChromaDB query (embeddings)
      ↓
Inject top-5 chunks into GPT-4o system prompt
      ↓
OpenAI streaming API → SSE chunks → Client
      ↓
Client renders markdown in real-time
      ↓
Session saved to MongoDB (ChatSession)
```

### Document Upload & RAG Processing Flow

```
Faculty uploads file (max 100MB)
      ↓
Multer stores in memory buffer
      ↓
Cloudinary upload → URL stored
      ↓
Document saved to MongoDB (status: pending)
      ↓
Admin triggers /documents/:id/process
      ↓
RAG Pipeline:
  extractText() → chunkText() → generateEmbeddings()
  → DocumentChunk.insertMany() + ChromaDB.upsert()
      ↓
Document status updated to "processed"
      ↓
Now searchable in AI Chat via RAG
```

### Authentication Flow

```
User: POST /auth/login
      ↓
Validate credentials → Check lock status
      ↓
bcrypt.compare(password)
      ↓
Generate: accessToken (JWT, 15min) + refreshToken (JWT, 7d)
      ↓
Set HttpOnly cookies + return user profile
      ↓
Client stores user state in authStore (Zustand)
      ↓
Axios interceptor: auto-attach Bearer token to all requests
Auto-refresh: if 401 → POST /auth/refresh-token → retry
```

---

## 11. Environment Variables

### Server (`server/.env`)

```env
# Server
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Database
MONGODB_URI=mongodb://localhost:27017/campusgpt

# Cache
REDIS_URL=redis://localhost:6379

# JWT
JWT_ACCESS_SECRET=<your_strong_secret>
JWT_REFRESH_SECRET=<your_strong_secret>
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d

# Email (Gmail SMTP)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password

# Cloudinary
CLOUDINARY_CLOUD_NAME=<cloud_name>
CLOUDINARY_API_KEY=<api_key>
CLOUDINARY_API_SECRET=<api_secret>

# AI
OPENAI_API_KEY=<openai_key>
CHROMA_SERVER_HOST=localhost
CHROMA_SERVER_HTTP_PORT=8000

# Logging
LOG_LEVEL=info
```

### Client (`client/.env`)

```env
VITE_API_URL=http://localhost:5000/api/v1
```

---

## 12. Docker & Deployment

### Services Defined in `docker-compose.yml`

| Service | Image | Port | Volume |
|---|---|---|---|
| MongoDB | mongo:6.0 | 27017 | mongodb_data |
| Redis | redis:7.0-alpine | 6379 | redis_data |
| ChromaDB | chromadb/chroma:latest | 8000 | chromadb_data |
| Server | Custom Dockerfile | 5000 | — |
| Client | Custom Dockerfile + nginx | 3000→80 | — |

All services share the `campusgpt_network` bridge network.

### Running with Docker

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f server

# Stop all
docker-compose down
```

### Running in Development

```bash
# 1. Start infrastructure
docker-compose up mongodb redis chromadb -d

# 2. Start server
cd server && npm run dev   # nodemon on port 5000

# 3. Start client
cd client && npm run dev   # Vite on port 5173
```

### Scripts

| Location | Command | Description |
|---|---|---|
| `server/` | `npm start` | Production server |
| `server/` | `npm run dev` | Dev with nodemon |
| `server/` | `npm run seed` | Seed database |
| `client/` | `npm run dev` | Vite dev server |
| `client/` | `npm run build` | Production build |
| `client/` | `npm run preview` | Preview production build |
| `client/` | `npm run lint` | OXLint linting |

### Client Production (Nginx)

The client Dockerfile builds a static bundle served by **nginx**. The `nginx.conf` is configured for SPA routing (all routes fallback to `index.html`).

---

## 13. Security Practices

| Layer | Practice |
|---|---|
| **Transport** | HTTPS in production, CORS whitelist |
| **Headers** | Helmet.js with CSP, HSTS, XSS-Filter |
| **Auth** | HttpOnly cookies, short-lived JWTs (15min) |
| **Password** | bcrypt (12 rounds), lockout after 5 failures |
| **Token Rotation** | Refresh token rotation, reuse detection |
| **Input** | Joi schema validation on all endpoints |
| **NoSQL Injection** | Custom sanitizer removes `$` and `.` keys |
| **Rate Limiting** | 20 req/15min on auth, 500 req/15min global |
| **Audit Trail** | All sensitive actions logged to AuditLog |
| **File Upload** | MIME type whitelist, 100MB max, memory storage |
| **Password Reset** | SHA-256 hashed token, 1-hour expiry, one-time use |
| **Session Management** | Last 5 sessions tracked, all invalidated on password reset |
| **Logging** | Winston daily rotate, HTTP logging via Morgan |

---

## 14. Feature Summary by Role

### 🎓 Student
- Access AI Chat grounded in department documents
- Chat directly with any PDF
- Generate AI notes for any topic
- Create AI-generated study plans with exam countdowns
- Track attendance with safe absence calculator
- Upload resume for ATS scoring and interview prep
- View department documents (approved)
- Receive notifications (document approvals, announcements)
- Manage profile and preferences

### 👨‍🏫 Faculty
- All student features
- Upload academic documents (syllabus, notes, circulars)
- Delete/update own uploaded documents
- View AI usage analytics
- View document analytics

### 🏛️ HOD (Head of Department)
- All faculty features
- Approve or reject uploaded documents
- Full faculty management (add/edit/remove)
- View all students in department
- Manage courses, subjects, timetable
- Post departmental notices
- Monitor ChromaDB / AI knowledge base status
- Re-trigger RAG re-indexing
- View department AI usage analytics
- Generate department reports
- Access department audit logs
- Manage department settings

### 🔧 Admin
- All HOD features (across all departments)
- User management (create, update, delete, role change, activate/deactivate)
- Access all audit logs
- View platform-wide analytics
- Trigger RAG processing

### 👑 Super Admin
- All admin features
- System health dashboard
- Toggle maintenance mode
- Feature flags control (enable/disable features per role/rollout %)
- Manage API keys
- Custom theme creation and activation
- Role permissions management (fine-grained per-role access control)
- Full audit log access
- View system logs

---

*Documentation generated from CampusGPT source code — July 2026*
