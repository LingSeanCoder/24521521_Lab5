# Task Decomposition — Homework 1 · `#JusticeForHimassTanVuu` Telemetry Reels Platform

Work Breakdown Structure (WBS) for the 8 atomic prompts. Phases map 1:1 to a prompt, a file
set, an acceptance gate and a Conventional Commit scope.

| Phase | Step | File Path | Deliverables | Acceptance Criteria | Commit Scope |
|-------|------|-----------|--------------|---------------------|--------------|
| 1 | Docs | `project-rules.md` | Frontend & Telemetry Reels Spec (100dvh snap, IO 0.75, HUD marquee, zero-effect filtering, WCAG 2.2 AA) + Backend Contract (Mongoose 8 compound unique index, Express 5 idempotent `$inc`, 409 E11000, Sept 23 2026 case). | Every law is testable and referenced by the code. | `docs: add project rules, WBS task decomposition, and README for Homework 1 capstone` |
| 1 | Docs | `TASK_DECOMPOSITION.md` | This WBS: Phases 1–8, exact paths, deliverables, acceptance criteria, commit scopes. | Table covers all 8 phases with no orphan file. | (same) |
| 1 | Docs | `README.md` | Overview, architecture highlights, API contract, env vars, localhost run + demo script. | A reviewer can run the demo from the README alone. | (same) |
| 2 | Scaffold | `package.json` | ESM root, `dev`/`build`/`preview`/`seed` scripts, React 19 deps, Vite 8 toolchain, npm workspaces + `concurrently`. | `npm install` succeeds; `npm run dev` starts web + API. | `chore: scaffold Vite React 19 config for localhost` |
| 2 | Scaffold | `vite.config.js` | React plugin, `server.port: 5173`, `/api` proxy → `http://localhost:5000`. | Dev server on 5173; proxy reachable. | (same) |
| 2 | Scaffold | `index.html` | HTML5 shell, `<title>#JusticeForHimassTanVuu — Telemetry Reels</title>`, mount `/src/main.jsx`. | Title correct; module script loads. | (same) |
| 3 | Backend Data | `server/package.json` | ESM server workspace, `dev`/`start`/`seed` scripts, express 5 + mongoose 8 + cors + dotenv + mongodb-memory-server. | `npm install` resolves the workspace. | `feat(server): add Mongoose 8 TelemetryReel, AppealSignature unique index, and Sept 23 2026 seed` |
| 3 | Backend Data | `server/config/db.js` | `connectDB()` with `MONGODB_URI` guard and flag-free `mongoose.connect`. | Throws a clear error when the URI is missing. | (same) |
| 3 | Backend Data | `server/models/TelemetryReel.js` | `title`, `playerTag` enum, `tournamentStage` enum, `videoUrl`, `timelineNote`, `caseDate` default `2026-09-23`, `telemetry{fps,verticalRecoilDeg,syncOffsetMs}`, `endorsements` min 0, `timestamps`. | Schema matches the frontend fallback contract exactly. | (same) |
| 3 | Backend Data | `server/models/AppealSignature.js` | `reelId` ObjectId ref, `voterHash` trimmed string, compound unique index `{ reelId: 1, voterHash: 1 }`. | Duplicate insert raises E11000. | (same) |
| 3 | Backend Data | `server/seed.js` | Idempotent upsert of 6 grounded reels (both players, 3 stages, realistic telemetry, Sept 23 2026 timeline); exported `seedReels()` + CLI. | Running twice keeps exactly 6 documents. | (same) |
| 4 | Backend API | `server/routes/reels.js` | `GET /api/v2/reels` (`playerTag`, `tournamentStage`, `createdAt: -1`, `.lean()`), `PATCH /api/v2/reels/:id/endorse` (ObjectId guard 400, voterHash 400, signature-first, atomic `$inc`, E11000 → 409, 404 + orphan rollback). | Manual curl: first PATCH 200, repeat PATCH 409, no counter drift. | `feat(api): implement Express 5 reels API with idempotent atomic $inc and 409 E11000 guard` |
| 4 | Backend API | `server/server.js` | `dotenv/config`, cors, json, `/health`, router mount, 404 + centralized error middleware, `connectDB()` before `listen`, in-memory Mongo demo fallback, graceful shutdown. | Boots with and without `MONGODB_URI`. | (same) |
| 4 | Backend API | `server/config/demoDb.js` | `startInMemoryMongo()` bootstraps `mongodb-memory-server` and sets `MONGODB_URI`; returns the server handle for shutdown. | `npm run dev` works on a machine with no MongoDB installed. | (same) |
| 5 | Frontend Data | `src/data/fallbackReels.js` | `FALLBACK_REELS`: 6 reels matching the Mongoose contract, valid 24-hex `_id`s, Sept 23 2026 metadata. | Offline feed renders identical content. | `feat(services): add Sept 23 2026 fallback telemetry reels and AbortController API client` |
| 5 | Frontend Data | `src/services/reelsApi.js` | `API_BASE_URL` from `VITE_API_BASE_URL`; `getOrCreateVoterHash()` (SHA-256 of a random UUID, persisted); `fetchReels({ playerTag, tournamentStage, signal })`; `endorseReel(reelId, voterHash)` with typed `ApiError` (`status: 409`, `code: 'E11000'`). | `signal` aborts the request; 409 surfaces as typed error. | (same) |
| 6 | Styles | `src/styles/tokens.css` | Dark minimalist tokens: `--bg-app`, `--bg-surface`, `--bg-hud`, `--text-primary`, `--text-muted`, `--accent-cyan`, `--accent-amber`, `--border-subtle`, `--touch-target: 44px`. | Tokens consumed by every stylesheet. | `style(reels): add 100dvh scroll-snap layout, telemetry HUD, and pure CSS @keyframes marquee` |
| 6 | Styles | `src/styles/telemetryReels.css` | `.reels-feed` 100dvh + mandatory snap, `.reel-card`, `.reel-video`, `.telemetry-hud` badges, `.hud-marquee` `@keyframes`, `.filter-bar`, `.reel-action-btn` 44px + `:focus-visible`, reduced-motion override, responsive rules. | Layout holds on 360×640 and 1440×900. | (same) |
| 7 | Components | `src/components/FilterBar.jsx` | `role="group"` filter buttons with `aria-pressed` for players and stages; live count. | Keyboard operable; 44px targets. | `feat(ui): implement WCAG 2.2 AA telemetry reels feed, HUD marquee, and zero-effect filters` |
| 7 | Components | `src/components/RecoilTelemetryHud.jsx` | Presentational HUD: `fps`, `verticalRecoilDeg`, `syncOffsetMs`, CSS marquee with `caseDate` + `timelineNote`. | No state; duplicate track `aria-hidden`. | (same) |
| 7 | Components | `src/components/TelemetryReelCard.jsx` | IO(0.75) play/pause/disconnect, mute toggle `aria-pressed`, endorse button with pending/endorsed/409 states. | No unhandled autoplay rejection; no leak. | (same) |
| 7 | Components | `src/components/TelemetryReelsFeed.jsx` | AbortController fetch, fallback dataset + offline banner, render-time derived filtering, stable `key={reel._id}`, live status region. | Zero secondary filtering effect. | (same) |
| 8 | Integration | `src/App.jsx` | `.app-shell` wrapper rendering `<TelemetryReelsFeed />`. | App mounts without console errors. | `feat(app): wire Homework 1 capstone app and verify frontend/backend build` |
| 8 | Integration | `src/main.jsx` | Import `tokens.css` + `telemetryReels.css`, `<StrictMode><App /></StrictMode>`. | Styles applied; StrictMode double-mount safe. | (same) |
| 8 | Verify | Root | `npm run build`; `node --check` on every server file; live smoke test of GET/PATCH/409; browser pass at 360px and 1440px. | Clean build, zero console errors, 409 proven. | (same) |

## Dependency graph

```
1 Docs ─┬─> 2 Scaffold ─┬─> 5 Data/Client ─┐
        │               └─> 6 Styles ──────┼─> 7 Components ─> 8 Integration ─> Verify
        └─> 3 Models/Seed ─> 4 API ────────┘
```

Phases 3–4 (backend) and 5–6 (frontend data/styles) are independent once Phase 2 lands, which is
why they can be built in parallel; Phase 7 depends on both, and Phase 8 is the integration gate.
