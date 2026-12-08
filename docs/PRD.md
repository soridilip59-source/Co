# Product Requirements Document (PRD) — CollabSphere

## 1. Product Overview
**CollabSphere** is an AI-powered developer collaboration and project management platform. It combines lightweight project/code sharing (inspired by GitHub) with collaborative markdown documentation (inspired by Notion), enhanced by **Google Gemini AI** for code explanation, note improvement, and automated README generation.

## 2. Problem Statement
Small developer teams and students often juggle separate tools for notes, code snippets, and documentation, and spend excessive time onboarding or writing boilerplate docs. CollabSphere unifies project workspace management, markdown notes, file sharing, and AI-assisted documentation in one place.

## 3. Target Users
- **Project Owner / Lead Developer:** Creates projects, invites team members, manages public sharing, generates project READMEs.
- **Project Member / Collaborator:** Creates/edits markdown notes, uploads code/asset files, uses Gemini AI to understand code and improve notes.
- **Public Viewer (Unauthenticated):** Views read-only shared project pages via a unique share link.

## 4. Core Features & User Stories

| ID | Feature | User Story | Acceptance Criteria |
|----|---------|------------|---------------------|
| **F1** | **User Authentication** | As a developer, I want to register and log in securely so my projects and notes are protected. | Register with name, email, password; password hashed with bcrypt; login returns JWT; protected routes reject invalid/missing tokens. |
| **F2** | **Project Collaboration** | As a user, I want to create projects and invite other registered users by email so we can collaborate. | Create project (name, description, scope); view dashboard of owned/joined projects; owner can add registered members; role-based access enforced. |
| **F3** | **Markdown Notes (CRUD)** | As a member, I want to create, edit, view, and delete markdown notes inside a project. | Rich markdown editor (SimpleMDE / EasyMDE) + rendered preview; persisted in MongoDB; tracks author and timestamps. |
| **F4** | **Gemini AI for Notes** | As a member, I want AI to explain a note or suggest improvements. | "Explain Note" and "Suggest Improvements" buttons call `/api/gemini/explain` and display structured AI output. |
| **F5** | **File Upload & Preview** | As a member, I want to upload code files and images, preview them, and ask AI to explain code. | Multer handles uploads securely; preview text/code files and images in-browser; "Explain this code" button for code files. |
| **F6** | **Contribution Analytics** | As a member, I want to see project activity metrics per member. | Dashboard displays total notes, total files, and per-member breakdown of notes created and files uploaded. |
| **F7** | **Public Share & README Gen** | As a project owner, I want to generate a README with Gemini and share a read-only project link. | Toggle public visibility + unique `shareId`; `/api/gemini/readme` drafts `README.md`; `/share/:shareId` renders read-only view without login. |

## 5. Non-Functional Requirements
- **Security:** Passwords never stored in plain text (`bcrypt`), stateless JWT auth, API keys (`GEMINI_API_KEY`, `JWT_SECRET`) stored in `.env`, file type & size validation on uploads.
- **Reliability:** Graceful error handling for DB failures, invalid tokens, and Gemini API rate limits/failures.
- **Portability:** Fully containerized with Docker & Docker Compose (`client`, `server`, `mongo`).
