# UIT // S3T Lab 5 (Part 1) · Ex4

React 19 + Vite frontend + Express 5 + Mongoose 8 backend, with real-time Pusher, Firebase v10+ Auth, MongoDB Change Streams, and the W3C WebMCP agentic web layer (Exercise 2.1, 2.2, 3.1 & 3.2).

## Overview

This project extends the Exercise 0.x / 1.x foundation with:

- **Exercise 2.1 — Killing the Slide 16 WebSocket Leak & Firebase v10+:** Leak-free `useRealtimeRoom` (strict `[roomId]` deps, full cleanup), Firebase v10+ modular auth (no v8 namespace, zero hardcoded keys), and `_id`-deduplicated realtime chat.
- **Exercise 2.2 — MongoDB Change Streams & Token-Verified API:** Normalized `Message` schema, `Message.watch()` Change Stream broadcaster, and Firebase Admin ID-token verification on all message endpoints.
- **Exercise 3.1 — Exposing React Tools via `navigator.modelContext`:** Read-only `searchEvidenceClips` and state-mutating `sendSupportMessage` registered as W3C WebMCP tools with strict JSON Schema parameters and clean unmount teardown.
- **Exercise 3.2 — Human-in-the-Loop Consent, `llms.txt` & React 9/19 Refactor:** Mandatory `requestUserInteraction` confirmation before any mutation, static `/public/llms.txt` for agent discoverability, and a modern UI using CSS Modules + `lucide-react`.

## Architecture Highlights

- **Leak-free realtime hook:** `useRealtimeRoom` keeps `onMessage` in a ref, deps `[roomId]` only, and cleans up with `channel.unbind_all()` → `client.unsubscribe()` → `client.disconnect()`.
- **Firebase v10+ modular:** `initializeApp`, `getAuth`, `GoogleAuthProvider`, `signInWithPopup`, `signOut`, `onAuthStateChanged`.
- **Change Streams:** `Message.watch([{ $match: { operationType: 'insert' } }])` broadcasts `doc._id.toString()` for stable React keys.
- **Token-verified API:** `Authorization: Bearer <token>` enforced by `verifyFirebaseToken`; server trusts `req.user`, never client-sent UIDs.
- **WebMCP tools:** `useEvidenceMcp` registers `searchEvidenceClips` (`readOnlyHint: true`); `useSupportMcp` registers `sendSupportMessage` (`readOnlyHint: false`) behind a HITL confirmation.
- **Modern UI:** `AgentStatusBadge` detects WebMCP at render time and uses `lucide-react` icons + a scoped CSS Module.

## Agentic Web (W3C WebMCP)

The app exposes two client-side tools on `navigator.modelContext` when the browser supports WebMCP (feature-detected with `'modelContext' in navigator`). Otherwise it runs normally in standby mode.

| Tool | `readOnlyHint` | Parameters | Behavior |
|------|----------------|------------|----------|
| `searchEvidenceClips` | `true` | `{ player: string }` | Case-insensitive search over `MOCK_CLIPS`; returns `{ query, totalMatches, clips }`. |
| `sendSupportMessage` | `false` | `{ roomId: string, message: string }` | Prompts a Human-in-the-Loop confirmation, then posts to `/api/v2/messages` with the Firebase ID token. |

**Human-in-the-Loop flow:** before any network mutation, the tool calls
`navigator.modelContext.requestUserInteraction({ type: 'confirm', prompt })`.
If the user denies, execution throws `new Error('Action canceled by user')` and no request is sent.

**Agent discoverability:** `public/llms.txt` documents the tool schemas, REST endpoints, rate limits, and prompt-injection policy. Vite copies it to `dist/llms.txt` at build time.

## Directory Tree

```
Ex4/
├── README.md
├── TASK_DECOMPOSITION.md
├── project-rules.md
├── package.json
├── index.html
├── vite.config.js
├── public/
│   └── llms.txt
├── server/
│   ├── package.json
│   ├── server.js
│   ├── seed.js
│   ├── changeStream.js
│   ├── config/
│   │   ├── db.js
│   │   └── pusher.js
│   ├── middleware/
│   │   └── verifyFirebaseToken.js
│   ├── models/
│   │   ├── Reel.js
│   │   └── Message.js
│   └── routes/
│       ├── reels.js
│       └── messages.js
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── tools/
    │   ├── queryClips.js
    │   └── sendSupportMessage.js
    ├── services/
    │   ├── reelsApi.js
    │   ├── firebase.js
    │   └── messagesApi.js
    ├── hooks/
    │   ├── useRealtimeRoom.js
    │   ├── useEvidenceMcp.js
    │   └── useSupportMcp.js
    ├── styles/
    │   ├── tokens.css
    │   ├── layout.css
    │   ├── reels.css
    │   └── chat.css
    ├── context/
    │   ├── AppProvider.jsx
    │   └── useAppContext.js
    ├── reducers/
    │   └── appReducer.js
    ├── data/
    │   └── mockClips.js
    └── components/
        ├── HeaderBar.jsx
        ├── EvidenceCard.jsx
        ├── EvidenceGrid.jsx
        ├── PaginationControls.jsx
        ├── ReelCard.jsx
        ├── ReelsFeed.jsx
        ├── AuthGate.jsx
        ├── ChatRoom.jsx
        ├── AgentStatusBadge.jsx
        └── AgentStatusBadge.module.css
```

## Environment Variables

### Frontend (`VITE_*`)

| Variable | Description |
|----------|-------------|
| `VITE_PUSHER_KEY` | Pusher public key |
| `VITE_PUSHER_CLUSTER` | Pusher cluster |
| `VITE_FIREBASE_API_KEY` | Firebase API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project id |
| `VITE_FIREBASE_APP_ID` | Firebase app id |
| `VITE_API_BASE_URL` | Backend base URL (default `http://localhost:5000`) |

### Backend (`process.env`)

| Variable | Description |
|----------|-------------|
| `PUSHER_APP_ID` | Pusher app id |
| `PUSHER_KEY` | Pusher key |
| `PUSHER_SECRET` | Pusher secret |
| `PUSHER_CLUSTER` | Pusher cluster |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Firebase service account JSON (or use `FIREBASE_PROJECT_ID` + ADC) |
| `MONGODB_URI` | MongoDB connection string (must be a Replica Set for Change Streams) |
| `PORT` | Backend port (default `5000`) |

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/v2/messages/:roomId` | Bearer | Recent messages, sorted `createdAt: 1` |
| `POST` | `/api/v2/messages` | Bearer | Create a message (server-derived sender) |
| `GET` | `/api/v2/reels` | — | List reels |
| `PATCH` | `/api/v2/reels/:id/endorse` | — | Atomic `$inc` endorsements |
| `GET` | `/health` | — | Health check |

## Setup & Run

### Frontend

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/ (includes dist/llms.txt)
```

### Backend

```bash
cd server
npm install
# create server/.env with the backend variables above
npm run seed
npm run dev      # http://localhost:5000
```

## MongoDB Replica Set Requirement

MongoDB Change Streams (`Message.watch()`) require a **Replica Set**. MongoDB Atlas supports this by default. For local MongoDB, start it with `--replSet rs0` and initiate the set:

```bash
mongod --replSet rs0 --dbpath ./data
# then in mongosh:
rs.initiate()
```

See `project-rules.md` for the full set of engineering laws.
