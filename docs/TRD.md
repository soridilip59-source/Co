# Technical Requirements Document (TRD) — CollabSphere

## 1. System Architecture
CollabSphere follows a **containerized 3-tier client-server architecture**:

```text
React + Redux Toolkit (Vite, Port 5173)
        │  REST JSON + Bearer JWT
        ▼
Node.js + Express.js API (Port 5000)
   ├──► MongoDB 7 (Port 27017) via Mongoose ODM
   ├──► Local Filesystem (/app/uploads) via Multer
   └──► Google Gemini API (@google/genai or REST)
```

All three runtime services (`client`, `server`, `mongo`) are orchestrated via `docker-compose.yml` on a shared Docker bridge network.

## 2. Technology Stack
- **Frontend:** React 18, Vite, **Redux Toolkit** (`@reduxjs/toolkit`, `react-redux`), React Router, Axios, SimpleMDE/EasyMDE (or markdown editor + `marked`/`react-markdown`), Tailwind CSS.
- **Backend:** Node.js 22, Express.js, Mongoose, `bcryptjs`, `jsonwebtoken`, `multer`, `@google/genai` (or `@google/generative-ai`), `cors`, `dotenv`, `uuid`.
- **Database:** MongoDB 7 (Docker volume `mongo_data`).
- **DevOps:** Docker, Docker Compose.

## 3. Database Schema Design (MongoDB / Mongoose)

### 3.1 `User`
- `name`: String (required)
- `email`: String (required, unique, lowercase)
- `password`: String (required, hashed with `bcryptjs`, `select: false` by default)
- `createdAt`, `updatedAt`: Timestamps

### 3.2 `Project`
- `name`: String (required)
- `description`: String
- `scope`: String
- `owner`: ObjectId (`ref: 'User'`, required)
- `members`: `[ObjectId]` (`ref: 'User'`)
- `isPublic`: Boolean (default `false`)
- `shareId`: String (unique UUID/slug for public read-only URL)
- `readme`: String (stores generated/edited README markdown)
- `createdAt`, `updatedAt`: Timestamps

### 3.3 `Note`
- `project`: ObjectId (`ref: 'Project'`, required)
- `author`: ObjectId (`ref: 'User'`, required)
- `title`: String (required)
- `content`: String (Markdown, required)
- `createdAt`, `updatedAt`: Timestamps

### 3.4 `File`
- `project`: ObjectId (`ref: 'Project'`, required)
- `uploadedBy`: ObjectId (`ref: 'User'`, required)
- `originalName`: String (required)
- `filename`: String (unique stored name on disk)
- `mimetype`: String (required)
- `size`: Number (bytes)
- `path`: String (server path)
- `createdAt`, `updatedAt`: Timestamps

## 4. Redux State Architecture (Frontend)
The Redux store (`src/store/store.js`) combines five domain slices:
1. `authSlice`: `user`, `token`, `loading`, `error` (`login`, `register`, `fetchMe`, `logout`)
2. `projectSlice`: `projects`, `currentProject`, `analytics`, `publicProject`, `loading`, `error`
3. `noteSlice`: `notes`, `activeNote`, `loading`, `error`
4. `fileSlice`: `files`, `previewContent`, `loading`, `error`
5. `geminiSlice`: `result`, `mode` (`explain` | `suggest` | `docs` | `readme`), `loading`, `error`

## 5. REST API Endpoints

### Auth (`/api/auth`)
- `POST /api/auth/register` — Register user, return `{ user, token }`
- `POST /api/auth/login` — Authenticate user, return `{ user, token }`
- `GET /api/auth/me` — *(Protected)* Return current authenticated user

### Projects (`/api/projects`)
- `POST /api/projects` — *(Protected)* Create project
- `GET /api/projects` — *(Protected)* List projects where user is owner or member
- `GET /api/projects/:id` — *(Protected, Member)* Get single project details
- `POST /api/projects/:id/members` — *(Protected, Owner)* Add member by email
- `GET /api/projects/:id/analytics` — *(Protected, Member)* Contribution counts per member
- `PATCH /api/projects/:id/share` — *(Protected, Owner)* Toggle `isPublic` & return `shareId`
- `PUT /api/projects/:id/readme` — *(Protected, Member)* Save project README
- `GET /api/projects/public/:shareId` — *(Public)* Read-only project, notes, and README

### Notes (`/api/notes`)
- `GET /api/notes/project/:projectId` — *(Protected, Member)* List notes for project
- `POST /api/notes/project/:projectId` — *(Protected, Member)* Create note
- `PUT /api/notes/:noteId` — *(Protected, Member)* Update note
- `DELETE /api/notes/:noteId` — *(Protected, Member)* Delete note

### Files (`/api/files`)
- `GET /api/files/project/:projectId` — *(Protected, Member)* List files in project
- `POST /api/files/project/:projectId` — *(Protected, Member)* Upload file via Multer
- `GET /api/files/:fileId/preview` — *(Protected, Member)* Stream image or return text content
- `DELETE /api/files/:fileId` — *(Protected, Member)* Delete file from disk & DB

### Gemini AI (`/api/gemini`)
- `POST /api/gemini/explain` — *(Protected)* Explain code or note content (or suggest note improvements)
- `POST /api/gemini/docs` — *(Protected)* Generate documentation for code
- `POST /api/gemini/readme` — *(Protected)* Generate `README.md` from project details & overview

## 6. Security & Error Handling
- JWT passed in `Authorization: Bearer <token>` header; verified in `authMiddleware.js`.
- Passwords hashed with `bcryptjs` (salt rounds = 10).
- Multer restricts file size (e.g., 5 MB) and sanitizes filenames.
- Centralized Express error handler returns consistent `{ message }` JSON without leaking stack traces in production.
