# Project Rules — Homework 3 · Multi-Room Real-Time Chat & Production Deploy

Take-Home Capstone (20% weight). Multi-room real-time chat for **Community Appeal Hub (`#JusticeForHimassTanVuu`)** and **'Hen Ho Nhung Khong Yeu' (Khiem & Huong Giang)** using React 19, Vite 6, Express 5, Mongoose 8, Pusher, and Firebase v10+. Every rule below is testable and maps to shipped code.

---

## 1. Dual Rooms Mandate Law

Strictly scope the app to exactly 2 rooms:

| Room ID | Name | Subtitle | Purpose |
|---------|------|----------|---------|
| `appeal-hub` | Community Appeal Hub | `#JusticeForHimassTanVuu • Evidence Verification` | Evidence verification, telemetry review, appeal coordination |
| `hhnky-tactical` | Hen Ho Nhung Khong Yeu | `Khiem & Huong Giang • Tactical Room` | Tactical coordination, private discussion |

No other room IDs are permitted. All schema enums, API validation, and UI lists MUST reference this exact set.

---

## 2. Scoped MongoDB Change Streams & Single-Socket Pusher Law

- **Change Stream pipeline** MUST watch ONLY `insert` operations scoped explicitly to `ALLOWED_ROOMS`:
  ```js
  const pipeline = [
    {
      $match: {
        operationType: 'insert',
        'fullDocument.roomId': { $in: ALLOWED_ROOMS },
      },
    },
  ];
  ```
  No other operation types, no unscoped watching.

- **Exactly 1 Pusher WebSocket connection** across 20+ messages and room switches. The architecture separates:
  1. **Client Lifecycle Effect** (`[]` deps): `new Pusher(...)` once, bind connection state, cleanup disconnects on unmount only.
  2. **Channel Subscription Effect** (`[roomId]` deps): subscribe/unsubscribe to `room-${roomId}` on the **same singleton client**, never create `new Pusher()` inside this effect.

- Switching between `appeal-hub` ↔ `hhnky-tactical` MUST reuse the exact same WebSocket (verify in DevTools Network → WS filter: exactly 1 connection line, event counter ≥ 20).

---

## 3. Firebase v10+ Auth & Express 5 Guard Law

- **Frontend**: Use ONLY Firebase v10+ Modular SDK:
  ```js
  import { initializeApp } from 'firebase/app';
  import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
  ```
  Zero v8 namespace calls (`firebase.auth()`, `firebase.initializeApp()`, etc.).

- **Backend**: `verifyFirebaseToken` Bearer middleware protects ALL `/api/v2/messages*` endpoints:
  - Require `Authorization: Bearer <idToken>` header.
  - Return **HTTP 401** with JSON `{ error: 'Missing or malformed Bearer token' }` for missing/malformed.
  - Return **HTTP 401** with JSON `{ error: 'Invalid or expired Firebase ID token' }` for any verification failure (expired, forged, wrong audience, revoked).
  - On success, attach `req.user = { uid, name, role }` (derive from token claims, never trust client input).

---

## 4. Zero Hardcoded Secrets Law (-20 pts penalty if leaked)

- Document ALL environment variables in `.env.example` (root) and `server/.env.example`.
- **Strictly `.gitignore`**:
  - Root: `.env`, `.env.local`, `.env.*.local`, `*.pem`, `*service-account*.json`, `*firebase-adminsdk*.json`
  - Server: `server/.env`, `server/.env.*`
  - Explicitly allow: `!.env.example`, `!server/.env.example`
- No real keys in any committed file. CI must fail if secrets detected.

---

## 5. Responsive WCAG 2.2 AA Polish Law

- **Adaptive Drawer** powered by modern CSS `@container` query switching at **`600px`**:
  - `< 600px`: Overlay drawer with `.drawer-toggle-btn` (`aria-expanded`/`aria-controls` synced), backdrop.
  - `≥ 600px`: Docked sidebar (static, `transform: none`), toggle button hidden.
- **Minimum 44×44px** touch targets on EVERY interactive control (`button`, `input`, `a`).
- **Contrast ≥ 4.5:1** text-to-background on ALL chat bubbles and metadata (verified via tokens).
- **Semantic landmarks**: `<header>`, `<main>`, `<aside>`, `<section aria-label>`, `<form>`, `<label>`.
- **Live region**: Message list uses `role="log"` with `aria-live="polite"` and `aria-relevant="additions"`.
- **Target Lighthouse Accessibility ≥ 95**.

---

## 6. Mongoose 8 & Express 5 Engineering Law

- **Mongoose 8**: ZERO deprecated options (`useNewUrlParser`, `useUnifiedTopology`, `useCreateIndex`, `useFindAndModify` forbidden). Connect via `await mongoose.connect(process.env.MONGODB_URI)`.
- **Express 5**: Async route handlers wrapped in try/catch; centralized error middleware `(err, req, res, next)` returning clean JSON; 404 fallback.
- **Compound index**: `messageSchema.index({ roomId: 1, createdAt: 1 })` for efficient history fetch.
- **CORS**: Allowlist from `CLIENT_ORIGIN` (comma-separated for local + deployed).

---

## 7. Seed & Verification Law

- **Seed script** (`server/seed.js`): Idempotent — inserts 4 messages per room (8 total) ONLY when collection is empty, referencing evidence verification for `appeal-hub` and tactical coordination for `hhnky-tactical`. Closes connection cleanly.
- **Verification checklist** (must pass for submission):
  1. Single WebSocket across 20+ messages + room switches (DevTools WS filter).
  2. `curl -i` with invalid Bearer token → HTTP 401.
  3. Adaptive drawer @container 600px breakpoint works.
  4. Lighthouse Accessibility ≥ 95.
  5. Zero secrets in repo (git status shows no `.env` files).
  6. `AI_FAILURE_AUDIT.md` populated with actual failures caught.

---

## 8. AI_FAILURE_AUDIT.md Deliverable (15% grade)

Maintain a rigorous structured hallucination & bug audit log with columns:
`ID`, `Phase / File`, `Category` (`Mongoose 8`, `Express 5`, `WebSocket Leak`, `Firebase v10+`, `CSS @container / A11y`, `Security / Secret Leak`), `AI Output / Hallucination`, `Root Cause & Evidence`, `Fix Applied`, `Verification Result`.

Include a pre-check checklist table covering top high-risk traps:
- Obsolete Mongoose flags
- `new Pusher()` in message deps
- Firebase v8 namespace
- Missing HTTP 401 guard
- Hardcoded keys
- Contrast < 4.5:1
- Missing `aria-expanded`

Record every actual failure caught during implementation and code review.

---

## 9. Conventional Commits & Git Law

Group by layer with explicit scopes:
- `docs:` (Phase 1), `chore:` (Phase 2), `feat(server):` (Phases 3–5), `feat(services):` (Phase 6), `feat(hooks):` (Phase 7), `style(chat):` (Phase 8), `feat(ui):` (Phase 9), `feat(app):` (Phase 10).

---

## 10. Production Deploy Law

- **Frontend**: Static host (Vercel/Netlify/GitHub Pages) serving `dist/`.
- **Backend**: Node/Express 5 host (Render/Railway/Fly.io) with CORS `CLIENT_ORIGIN`, MongoDB Atlas **Replica Set** (required for Change Streams), Pusher credentials, Firebase Admin service account.
- **Environment**: All production keys in host platform secret manager, never in repo.
