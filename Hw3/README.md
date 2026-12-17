# Homework 3 — Multi-Room Real-Time Chat & Production Deploy

Take-Home Capstone (20% weight). A production-grade multi-room real-time chat application for **Community Appeal Hub (`#JusticeForHimassTanVuu`)** evidence verification and **'Hen Ho Nhung Khong Yeu' (Khiem & Huong Giang)** tactical coordination, built with **React 19 + Vite 6 + Express 5 + Mongoose 8 + Pusher + Firebase v10+**.

> **Academic context**: Both rooms are fictional case spaces for this assignment. No real persons or private conversations are represented.

---

## Architecture Overview

### Dual-Room Topology

| Room ID | Name | Subtitle | Use Case |
|---------|------|----------|----------|
| `appeal-hub` | Community Appeal Hub | `#JusticeForHimassTanVuu • Evidence Verification` | Public evidence review, telemetry discussion, appeal drafting |
| `hhnky-tactical` | Hen Ho Nhung Khong Yeu | `Khiem & Huong Giang • Tactical Room` | Private tactical coordination, sensitive discussion |

### Code Contract → Part 2, Slide 32

| Layer | Technology | Responsibility |
|-------|------------|----------------|
| **Frontend** | React 19, Vite 6 | SPA with adaptive drawer (@container 600px), WCAG 2.2 AA |
| **Auth** | Firebase v10+ Modular SDK | Google OAuth, ID token minting, auth state |
| **API** | Express 5 | REST endpoints (`/api/v2/rooms`, `/api/v2/messages*`), Bearer guard |
| **Realtime** | Pusher (client) + MongoDB Change Streams (server) | Single WebSocket across room switches, scoped insert broadcast |
| **Database** | MongoDB Atlas (Replica Set) + Mongoose 8 | `Message` collection, compound index `(roomId, createdAt)` |
| **Deploy** | Static host (frontend) + Node host (backend) | CORS allowlist, env secrets in platform secret manager |

---

## Directory Structure

```
Hw3/
├── .gitignore
├── .env.example
├── project-rules.md
├── TASK_DECOMPOSITION.md
├── AI_FAILURE_AUDIT.md
├── README.md
├── package.json
├── vite.config.js
├── index.html
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── config/
│   │   ├── db.js
│   │   └── pusher.js
│   ├── models/
│   │   └── Message.js
│   ├── middleware/
│   │   └── verifyFirebaseToken.js
│   ├── changeStream.js
│   ├── routes/
│   │   ├── rooms.js
│   │   └── messages.js
│   ├── seed.js
│   └── server.js
└── src/
    ├── data/
    │   └── rooms.js
    ├── services/
    │   ├── firebase.js
    │   └── chatApi.js
    ├── hooks/
    │   └── useScopedPusherRoom.js
    ├── styles/
    │   ├── tokens.css
    │   └── chat.css
    ├── components/
    │   ├── AuthBar.jsx
    │   ├── RoomDrawer.jsx
    │   ├── MessageList.jsx
    │   └── MessageComposer.jsx
    ├── App.jsx
    └── main.jsx
```

---

## Environment Variables

### Frontend (`.env` from `.env.example`)

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Backend API base URL | `http://localhost:5000` |
| `VITE_PUSHER_KEY` | Pusher app key (public) | `your_pusher_key` |
| `VITE_PUSHER_CLUSTER` | Pusher cluster | `ap1` |
| `VITE_FIREBASE_API_KEY` | Firebase Web API Key | `your_firebase_api_key` |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Auth Domain | `your-project.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | Firebase Project ID | `your-project-id` |
| `VITE_FIREBASE_APP_ID` | Firebase App ID | `your_firebase_app_id` |

### Backend (`server/.env` from `server/.env.example`)

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | API server port | `5000` |
| `CLIENT_ORIGIN` | Comma-separated allowed origins | `http://localhost:5173,https://your-frontend.vercel.app` |
| `MONGODB_URI` | **MongoDB Atlas Replica Set** SRV URI (required for Change Streams) | `mongodb+srv://user:pass@cluster.mongodb.net/lab5_chat?retryWrites=true&w=majority` |
| `PUSHER_APP_ID` | Pusher App ID | `your_pusher_app_id` |
| `PUSHER_KEY` | Pusher Key | `your_pusher_key` |
| `PUSHER_SECRET` | Pusher Secret (server-only) | `your_pusher_secret` |
| `PUSHER_CLUSTER` | Pusher Cluster | `ap1` |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Full service account JSON (single line, escaped) OR empty for ADC | `{"type":"service_account",...}` |
| `FIREBASE_PROJECT_ID` | Firebase Project ID (fallback if no service account) | `your-project-id` |

---

## Localhost Setup & Run

### Prerequisites

- Node.js 18+ and npm
- **MongoDB Atlas account** (Free tier M0 cluster is a Replica Set — required for Change Streams)
- **Pusher account** (Free tier: 200k messages/day, 100 concurrent connections)
- **Firebase project** (Free tier: Authentication → Google provider enabled)

### 1. Configure Environment (ZERO SECRETS IN REPO)

```powershell
cd D:\Projects\WebPractice\24521521_Lab5\Hw3

# Frontend
copy .env.example .env
# Edit .env with your real keys

# Backend
copy server\.env.example server\.env
# Edit server\.env with your real keys (especially MONGODB_URI Atlas SRV, PUSHER_*, FIREBASE_SERVICE_ACCOUNT_JSON)
```

**CRITICAL**: Verify `git status` shows **no `.env` files** before any commit. Leaked secrets = **-20 pts**.

### 2. Install & Seed

```powershell
# Frontend deps
npm install

# Backend deps
cd server && npm install && cd ..

# Seed initial messages (requires MongoDB Atlas URI in server/.env)
cd server && npm run seed && cd ..
```

### 3. Run Locally (Two Terminals)

**Terminal 1 — Backend (API + Change Stream + Pusher):**
```powershell
cd server && npm run dev
# Starts on http://localhost:5000
# Logs: "Change Stream started", "Server listening on 5000"
```

**Terminal 2 — Frontend (Vite Dev Server):**
```powershell
npm run dev
# Opens http://localhost:5173
```

### 4. Local Verification

1. Open `http://localhost:5173` in Chrome.
2. Sign in with Google (Firebase Auth).
3. Verify header shows **WS: connected • 0 events**.
4. Send 10 messages in `appeal-hub`, switch to `hhnky-tactical`, send 10 more.
4. **DevTools → Network → WS filter**: Exactly **1 Pusher connection line**, `receivedEventCount ≥ 20`.
5. **Test HTTP 401 Guard**:
   ```bash
   curl -i http://localhost:5000/api/v2/messages/appeal-hub -H "Authorization: Bearer invalid-token"
   # Must return: HTTP/1.1 401 Unauthorized { "error": "Invalid or expired Firebase ID token" }
   ```
6. **Adaptive Drawer @container 600px**:
   - DevTools device toolbar < 600px → drawer toggle button visible (`aria-expanded="true/false"`), sidebar off-canvas.
   - ≥ 600px → sidebar docked left, toggle button hidden.
7. **Lighthouse Accessibility**:
   - Chrome DevTools → Lighthouse → Accessibility only → **Score ≥ 95**.
   - Screenshot the report.

---

## Production Deployment

### Frontend (Static Host: Vercel / Netlify / GitHub Pages)

1. Build: `npm run build` → outputs `dist/`
2. Deploy `dist/` to static host.
3. Set **Environment Variables** in host dashboard (same as `.env` but production values).
4. Custom domain (optional).

### Backend (Node Host: Render / Railway / Fly.io / VPS)

1. Ensure **MongoDB Atlas** cluster is a **Replica Set** (M0 free tier qualifies). Change Streams **require** Replica Set.
2. Set **Environment Variables** in host dashboard (same as `server/.env` but production values):
   - `CLIENT_ORIGIN`: Comma-separated production frontend URL(s), e.g., `https://your-app.vercel.app`
   - `MONGODB_URI`: Atlas SRV URI
   - `PUSHER_APP_ID`, `PUSHER_KEY`, `PUSHER_SECRET`, `PUSHER_CLUSTER`
   - `FIREBASE_SERVICE_ACCOUNT_JSON`: Paste entire JSON as single-line string (escape newlines) OR use ADC if host supports it
   - `FIREBASE_PROJECT_ID`
3. Deploy `server/` as Node service:
   - Build command: `npm install` (or `npm ci`)
   - Start command: `npm start` (runs `node server.js`)
4. Verify health endpoint: `GET https://your-api-host/health` → `{ "status": "ok", "rooms": ["appeal-hub","hhnky-tactical"], ... }`
5. Verify CORS: Frontend can call API without CORS errors.

### Secrets Management

- **Never** commit `.env`, `server/.env`, or service account JSON.
- Use host platform **Secret Manager** (Vercel Env, Render Secret Files, Railway Variables, Fly.io Secrets, GitHub Actions Secrets).
- Rotate Pusher secret and Firebase service account if ever exposed.

---

## API Reference

### `GET /api/v2/rooms`

```json
[
  { "id": "appeal-hub", "name": "Community Appeal Hub", "subtitle": "#JusticeForHimassTanVuu • Evidence Verification" },
  { "id": "hhnky-tactical", "name": "Hen Ho Nhung Khong Yeu", "subtitle": "Khiem & Huong Giang • Tactical Room" }
]
```

### `GET /api/v2/messages/:roomId`

Headers: `Authorization: Bearer <Firebase ID Token>`

Response (200): Last 100 messages, `createdAt` ascending.
```json
[
  { "_id": "...", "roomId": "appeal-hub", "senderUid": "...", "senderName": "Analyst", "role": "reviewer", "evidenceRef": "clip-himass-grandfinals-r4", "text": "Recoil drift within spec.", "createdAt": "2026-09-23T10:00:00.000Z" }
]
```

### `POST /api/v2/messages`

Headers: `Authorization: Bearer <Firebase ID Token>`, `Content-Type: application/json`

Body:
```json
{ "roomId": "appeal-hub", "text": "Message text", "evidenceRef": "clip-..." }
```
- `roomId` must be in `ALLOWED_ROOMS`.
- `text` required, max 2000 chars.
- `evidenceRef` optional, max 120 chars.
- `senderUid` and `senderName` derived **strictly from verified token** (never client-supplied).

Response (201): Created message document.

---

## Verification Checklist (Required for Submission)

| Check | Command / Action | Expected |
|-------|------------------|----------|
| Build frontend | `npm run build` | Vite builds `dist/` without errors |
| Build backend syntax | `node --check server/**/*.js` | All files pass syntax check |
| Single WebSocket | DevTools Network → WS filter, send 20+ msgs across both rooms | Exactly 1 WS connection, `receivedEventCount ≥ 20` |
| HTTP 401 Guard | `curl -i http://localhost:5000/api/v2/messages/appeal-hub -H "Authorization: Bearer bad"` | HTTP 401, JSON error |
| Adaptive Drawer | Resize DevTools <600px / ≥600px | Toggle btn + off-canvas drawer <600px; docked sidebar ≥600px |
| Lighthouse A11y | Chrome DevTools → Lighthouse → Accessibility | Score ≥ 95 |
| Zero secrets in repo | `git status` | No `.env`, `server/.env`, `*.pem`, `*service-account*.json` tracked |
| AI_FAILURE_AUDIT.md populated | Open file | Real entries logged (not empty template) |

---

## Deliverables

| Deliverable | Location / Link |
|-------------|-----------------|
| **Deployed Frontend URL** | `https://your-frontend.vercel.app` (or Netlify/GitHub Pages) |
| **Deployed Backend URL** | `https://your-api.render.com` (or Railway/Fly.io) |
| **Repository** | `https://github.com/LingSeanCoder/24521521_Lab5` (folders `Hw1/`, `Hw2/`, `Hw3/`) |
| **AI_FAILURE_AUDIT.md** | `Hw3/AI_FAILURE_AUDIT.md` (15% grade — must be populated with real findings) |

---

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| Change Stream doesn't fire | MongoDB **must be Replica Set** (Atlas M0+). Local `mongod` standalone doesn't support Change Streams. |
| Pusher connection fails | Verify `VITE_PUSHER_KEY` and `VITE_PUSHER_CLUSTER` in frontend `.env`; `PUSHER_*` in backend. |
| Firebase sign-in popup blocked | Allow popups for `localhost:5173`; check Firebase Console → Authentication → Authorized domains. |
| HTTP 401 on valid token | Clock skew? Token expired? Check `FIREBASE_SERVICE_ACCOUNT_JSON` format (single-line escaped JSON). |
| Drawer not switching at 600px | Ensure `@container chat (min-width: 600px)` in `chat.css`; `.chat-workspace` has `container-type: inline-size; container-name: chat`. |
| Lighthouse < 95 | Check contrast ratios in `tokens.css`; ensure all buttons ≥44×44px; `aria-expanded` sync; `role="log"` on message list. |

---

## Related Documents

- [`project-rules.md`](./project-rules.md) — Binding engineering laws
- [`TASK_DECOMPOSITION.md`](./TASK_DECOMPOSITION.md) — Phase-by-phase WBS
- [`AI_FAILURE_AUDIT.md`](./AI_FAILURE_AUDIT.md) — 15% grade audit log (must be populated)

See `Hw1/README.md` and `Hw2/README.md` for Homework 1 & 2 documentation.
