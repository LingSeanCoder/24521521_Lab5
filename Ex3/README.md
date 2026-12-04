# UIT // S3T Lab 5 (Part 1) · Ex3

React 19 + Vite frontend + Express 5 + Mongoose 8 backend, with real-time Pusher, Firebase v10+ Auth, and MongoDB Change Streams (Exercise 2.1 & 2.2).

## Overview

This project extends the Exercise 0.x / 1.x foundation with:

- **Exercise 2.1 — Killing the Slide 16 WebSocket Leak & Firebase v10+:** Leak-free `useRealtimeRoom` (strict `[roomId]` deps, full cleanup), Firebase v10+ modular auth (no v8 namespace, zero hardcoded keys), and `_id`-deduplicated realtime chat.
- **Exercise 2.2 — MongoDB Change Streams & Token-Verified API:** Normalized `Message` schema, `Message.watch()` Change Stream broadcaster, and Firebase Admin ID-token verification on all message endpoints.

## Architecture Highlights

- **Leak-free realtime hook:** `useRealtimeRoom` keeps `onMessage` in a ref, deps `[roomId]` only, and cleans up with `channel.unbind_all()` → `client.unsubscribe()` → `client.disconnect()`.
- **Firebase v10+ modular:** `initializeApp`, `getAuth`, `GoogleAuthProvider`, `signInWithPopup`, `signOut`, `onAuthStateChanged`.
- **Change Streams:** `Message.watch([{ $match: { operationType: 'insert' } }])` broadcasts `doc._id.toString()` for stable React keys.
- **Token-verified API:** `Authorization: Bearer <token>` enforced by `verifyFirebaseToken`; server trusts `req.user`, never client-sent UIDs.

## Directory Tree

```
Ex3/
├── README.md
├── TASK_DECOMPOSITION.md
├── project-rules.md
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
    ├── services/
    │   ├── reelsApi.js
    │   ├── firebase.js
    │   └── messagesApi.js
    ├── hooks/
    │   └── useRealtimeRoom.js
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
        └── ChatRoom.jsx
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
npm install pusher-js firebase
npm run dev      # http://localhost:5173
npm run build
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
