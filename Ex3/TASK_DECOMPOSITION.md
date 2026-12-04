# Task Decomposition — UIT S3T Lab 5 (Part 1) · Ex3

Work Breakdown Structure (WBS). Phases 1–14 are inherited from the Exercise 0.x / 1.x foundation (Split Context, Zero-Effect Pagination, Reels, Express 5/Mongoose 8). Phases 15–22 cover Exercise 2.1 & 2.2 (Realtime Pusher + Firebase v10+ + Change Streams).

| Phase | Step | File Path | Responsibilities | Acceptance Criteria | Commit Scope |
|-------|------|-----------|------------------|---------------------|--------------|
| 1–14 | Foundation | `src/**`, `server/**` | Split Context, Zero-Effect Pagination, Vertical Reels, Express 5 + Mongoose 8 atomic `$inc`. | Existing behavior preserved. | (inherited) |
| 15 | Docs | `project-rules.md` | Add Real-Time Frontend Laws (2.1) + Real-Time Backend & Security Laws (2.2). | Both law groups documented. | `docs: extend rules, WBS, and README for realtime Pusher, Firebase v10+, and Change Streams` |
| 15 | Docs | `TASK_DECOMPOSITION.md` | Append Phases 15–22 with paths, deliverables, criteria, scopes. | Table covers 15–22. | (same) |
| 15 | Docs | `README.md` | Document frontend/backend env vars, `/api/v2/messages` endpoints, Replica Set requirement. | README complete. | (same) |
| 16 | Backend Core | `server/package.json` | Add `pusher` + `firebase-admin` dependencies. | `npm install` succeeds. | `feat(server): add normalized Message schema, env Pusher config, and Firebase token middleware` |
| 16 | Backend Core | `server/models/Message.js` | Normalized schema: roomId (index), senderUid, senderName, role enum, text (maxlength 2000), timestamps. | Validated structured fields. | (same) |
| 16 | Backend Core | `server/config/pusher.js` | Singleton Pusher from `process.env`, `useTLS: true`, zero hardcoded creds. | Env-driven only. | (same) |
| 16 | Backend Core | `server/middleware/verifyFirebaseToken.js` | firebase-admin init (`!admin.apps.length`), Bearer token verify, attach `req.user`, 401 on failure. | 401 for missing/invalid tokens. | (same) |
| 17 | Backend Streaming | `server/changeStream.js` | `Message.watch([{ $match: { operationType: 'insert' } }])`, broadcast `_id.toString()` via `pusher.trigger`, error listener, return stream. | Emits stable `_id`; no crash without replica set. | `feat(realtime): add MongoDB Change Stream broadcaster and token-verified messages API` |
| 17 | Backend Streaming | `server/routes/messages.js` | `GET /api/v2/messages/:roomId`, `POST /api/v2/messages` protected by `verifyFirebaseToken`; trust `req.user` only. | Token required; no spoofed UIDs. | (same) |
| 17 | Backend Streaming | `server/server.js` | Mount messagesRouter; `startMessageChangeStream()` after `connectDB()`; graceful close on SIGINT/SIGTERM. | Stream starts; graceful shutdown. | (same) |
| 18 | Frontend Auth/API | `src/services/firebase.js` | Firebase v10+ modular imports; config from `VITE_FIREBASE_*`; export auth, provider, sign-in/out, subscribe. | No v8 namespace; zero hardcoded keys. | `feat(auth): add Firebase v10+ modular SDK service and token-verified messages API client` |
| 18 | Frontend Auth/API | `src/services/messagesApi.js` | `fetchRoomMessages(roomId, idToken, { signal })`, `sendRoomMessage({ roomId, text }, idToken)` with Bearer header. | Descriptive errors on !ok. | (same) |
| 19 | Hook | `src/hooks/useRealtimeRoom.js` | `onMessageRef`, strict `[roomId]` deps, `channel.unbind_all()` + `client.unsubscribe()` + `client.disconnect()` cleanup. | Zero WebSocket leak; no stale closures. | `feat(hooks): implement leak-free useRealtimeRoom with strict roomId dependency` |
| 20 | Styles | `src/styles/chat.css` | `.chat-shell`, `.room-switcher`, `.chat-messages`, `.chat-bubble`, `.chat-composer`, `.auth-gate`, 44px buttons. | Theme-aware; no rigid 800px. | `style(chat): add responsive dark/light theme styles for realtime chat and auth gate` |
| 21 | Components | `src/components/AuthGate.jsx` | Sign-in card + compact user status bar; `44×44px` buttons. | Sign-in/out functional. | `feat(chat): implement AuthGate and realtime ChatRoom with _id deduplication` |
| 21 | Components | `src/components/ChatRoom.jsx` | roomId/messages/draft state, fetch history with AbortController, `useRealtimeRoom` with `_id` dedup, `key={msg._id}`, send via `user.getIdToken()`. | No duplicate keys; history + live inserts. | (same) |
| 22 | Integration | `src/components/HeaderBar.jsx` | Add `'chat'` tab button (`.tab-btn`, 44px) via `SET_ACTIVE_TAB`. | Three tabs render. | `feat(app): integrate realtime ChatRoom tab and verify full frontend/backend build` |
| 22 | Integration | `src/App.jsx` | Subscribe `subscribeAuthState` with cleanup; chat tab renders AuthGate + ChatRoom; reels/evidence intact. | Auth state wired; existing tabs preserved. | (same) |
| 22 | Integration | `src/main.jsx` | Import `./styles/chat.css`. | Stylesheet loaded. | (same) |
| 22 | Verify | Root | `npm run build` (frontend), `node --check` (backend), no hardcoded secrets, no Firebase v8 namespace. | Clean build; zero violations. | `chore: verify build and realtime security compliance` |
