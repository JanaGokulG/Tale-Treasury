# Tale-Treasury

**Live Website:** https://tale-treasury.vercel.app/

Tale-Treasury is a full-stack, interactive AI storytelling web application built for children aged 8 to 11. Users steer AI-generated stories through real-time branching choices, with active session auto-saving, a personal story archive, PDF export, login streak tracking, and automated achievement trophies.

---

## Tech Stack

- **Frontend:** React 19, Vite 8, React Router DOM 7, Axios, Bootstrap 5, `lottie-react`, `jsPDF`, `@react-oauth/google`
- **Backend:** Node.js, Express 5, Mongoose 9, `bcrypt`, `jsonwebtoken`, `google-auth-library`, `multer`, `cloudinary`
- **Database:** MongoDB (MongoDB Atlas)
- **AI Inference:** Groq Chat Completions API (`text/event-stream` SSE), defaulting to `qwen/qwen3.8-27b` with automatic `429` retry/backoff and fallback to `openai/gpt-oss-20b` and `allam-2-7b`
- **Media Storage:** Cloudinary (profile avatar uploads)
- **Deployment:** Vercel (frontend SPA) & Render (backend API)

---

## Implemented Features & Architecture

### 1. Authentication & User Profile
- **Email/Password Auth:** `bcrypt` password hashing and JWT bearer token issuance (`POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/logout`).
- **Google OAuth:** Client-side `@react-oauth/google` ID token flow verified server-side via `OAuth2Client.verifyIdToken` (`POST /api/auth/google`), with automatic user provisioning.
- **Profile & Media:** Display name updates (`PATCH /api/auth/update-name`), user profile retrieval (`GET /api/auth/me`), and in-memory `multer` stream uploads to Cloudinary (`POST /api/auth/avatar`).
- **Route Protection:** `ProtectedRoute` guards `/dashboard`, `/InteractiveStory`, and `/InteractiveStory/:id` using the stored JWT.

### 2. Streaming Story Engine & Persistence
- **SSE Story Streaming (`POST /api/story/generate`):** Protected backend proxy that streams Groq Chat Completions SSE chunks (`max_tokens: 1200`) to the frontend, where `streamFromGroq` parses `data:` frames incrementally to render chapters and choices live.
- **Active Session Auto-Save:** Upserts the active `Story` document (`genre`, `ageGroup`, `prompt`, `storySegments`, `currentText`, `choices`, `wordCount`, `isGenerating`) via `GET`, `POST`, and `DELETE /api/story/session` so reloads preserve in-progress stories.
- **Story Archive & PDF Export:** Saves finalized multi-chapter stories to `CompletedStory` (`POST /api/story/completed`, `GET /api/story/completed`, `DELETE /api/story/completed/:id`, `GET /api/story/:id`) and exports stories to A4 PDFs via `jsPDF`.

### 3. Gamification & Responsive Dashboard
- **Responsive Dashboard Switching:** `DashboardSwitch` renders `Dashboard` (desktop) or `SmallDashboard` (mobile/compact view) with a light/dark mood lamp, Lottie companion animation, and reading calendar.
- **Login Streaks & Trophies:** `GET /api/auth/streak`, `GET /api/trophies`, and `POST /api/trophies/check` evaluate and award 6 trophies (`first_story_read`, `night_owl`, `seven_day_streak`, `story_weaver`, `archive_keeper`, `genre_explorer`), deduplicated in MongoDB with a compound unique index on `{ userId, trophyId }`.

---

## API Endpoints

- **Health:** `GET /health`
- **Auth (`/api/auth`):** `POST /signup`, `POST /login`, `POST /google`, `POST /logout`, `GET /me`, `GET /streak`, `POST /avatar`, `PATCH /update-name`
- **Stories (`/api/story`):** `POST /generate`, `GET/POST/DELETE /session`, `GET/POST /completed`, `DELETE /completed/:id`, `GET /:id`
- **Trophies (`/api/trophies`):** `GET /`, `POST /check`

---

## Environment Variables

### Backend (`backend/.env`)
- `PORT` — Server port (defaults to `5000`)
- `MONGO_URI` — MongoDB connection string
- `JWT_SECRET` — Secret key for signing JWTs
- `GOOGLE_CLIENT_ID` — Google OAuth 2.0 Client ID
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — Cloudinary credentials
- `GROQ_API_KEY` — Groq API key
- `GROQ_MODEL` *(optional)* — Defaults to `qwen/qwen3.8-27b`
- `CLIENT_URL` *(optional)* — Comma-separated allowed CORS origins (defaults to `http://localhost:5173`)

### Frontend (`frontend/.env`)
- `VITE_API_URL` — Backend API base URL (defaults to `http://localhost:5000/api`)
- `VITE_GOOGLE_CLIENT_ID` — Google OAuth 2.0 Client ID

---

## Screenshots

login/signup page:
<img width="1871" height="1003" alt="Screenshot 2026-05-23 103911" src="https://github.com/user-attachments/assets/b133e7e6-f3aa-4a0f-a461-5ad1c16a5068" />


dashboard lightmode:

<img width="1904" height="1001" alt="Screenshot 2026-05-23 104315" src="https://github.com/user-attachments/assets/df8396b6-b2db-4542-bf8a-2abf447f15e3" />

dashboard dark mode:

<img width="1891" height="998" alt="Screenshot 2026-05-23 104333" src="https://github.com/user-attachments/assets/a2bcd9ed-6ec9-4440-a6dc-8c9cbe63e034" />

story generation:
<img width="1874" height="1003" alt="Screenshot 2026-05-23 104401" src="https://github.com/user-attachments/assets/9e056677-a758-4947-be26-61762cfac6ff" />
