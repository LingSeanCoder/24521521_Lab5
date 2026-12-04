# Task Decomposition — UIT S3T Lab 5 (Part 1) · Ex2

Work Breakdown Structure (WBS) from Phase 1 (Docs) through Phase 14 (Integration & Verify), covering Exercise 0.1, 0.2, 1.1 and 1.2.

| Phase | Step | File Path | Responsibilities | Acceptance Criteria | Commit Scope |
|-------|------|-----------|------------------|---------------------|--------------|
| 1 | Docs | `project-rules.md` | Engineering laws: Pure Reducer, Split Context, Zero-Effect, Legacy Bug Prevention, Responsive CSS, Reels Frontend Laws, Express 5/Mongoose 8 Laws. | All laws documented with compliant snippets. | `docs: extend rules, WBS, and README` |
| 1 | Docs | `TASK_DECOMPOSITION.md` | WBS Phases 1–14 with exact paths, deliverables, acceptance criteria, commit scopes. | Table covers all phases with measurable criteria. | `docs: extend rules, WBS, and README` |
| 1 | Docs | `README.md` | Overview, architecture, directory tree, API endpoints, env vars, run commands. | README documents backend + frontend setup. | `docs: extend rules, WBS, and README` |
| 2 | Backend Data | `server/package.json` | `"type": "module"`, scripts (dev/start/seed), deps express@^5, mongoose@^8, cors, dotenv. | `npm install` succeeds. | `feat(server): add Mongoose 8 connection, numeric endorsements Reel schema, and seed script` |
| 2 | Backend Data | `server/config/db.js` | `connectDB()` with `mongoose.connect(process.env.MONGODB_URI)`, no obsolete flags, clean exit on failure. | Connection established; no deprecated options. | (same) |
| 2 | Backend Data | `server/models/Reel.js` | `reelSchema` with `timestamps: true`, `endorsements: { type: Number, default: 0, min: 0 }`. | Numeric endorsements; no legacy `likes: String`. | (same) |
| 2 | Backend Data | `server/seed.js` | Idempotent async/await seed, 5 sample reels, close connection. | Seed runs without callbacks. | (same) |
| 3 | Backend API | `server/routes/reels.js` | `GET /api/v2/reels`, `POST /api/v2/reels`, `PATCH /api/v2/reels/:id/endorse` with atomic `$inc`. | Zero callbacks; ObjectId validation; 400/404 handling. | `feat(api): implement Express 5 reels router with atomic $inc endorse endpoint` |
| 3 | Backend API | `server/server.js` | dotenv, express, cors, json, `/health`, router mount, 404 + centralized error middleware, connectDB before listen. | Server starts; clean JSON errors. | (same) |
| 4 | Frontend API | `src/services/reelsApi.js` | `fetchReels({ signal })`, `endorseReel(id)`, `FALLBACK_REELS`. | AbortSignal support; descriptive errors; fallback data. | `feat(services): add Fetch API client for v2 reels and atomic endorse` |
| 5 | Frontend CSS | `src/styles/reels.css` | `.reels-feed` 100dvh scroll-snap, `.reel-video` object-fit cover, native `@keyframes` marquee, 44px controls. | No react-ticker/MUI; snap layout; accessible controls. | `style(reels): add 100dvh scroll-snap layout, object-fit cover, and native CSS marquee` |
| 6 | Frontend Components | `src/components/ReelCard.jsx` | IntersectionObserver(0.75) autoplay, disconnect cleanup, mute/pause state, SVG action buttons. | Plays only ≥75% visible; pauses offscreen. | `feat(reels): implement ReelCard with IntersectionObserver autoplay and ReelsFeed` |
| 6 | Frontend Components | `src/components/ReelsFeed.jsx` | `useState([])`, fetch with AbortController, offline fallback, endorse sync via server response. | Offline banner; endorsements synced. | (same) |
| 7 | Integration | `src/App.jsx` | Render `<ReelsFeed />` for `'reels'` tab; `<EvidenceGrid/>`+`<PaginationControls/>` for `'evidence'`; reset page in handler. | Both tabs functional; zero useEffect derived state. | `feat(app): integrate ReelsFeed into reels tab and load reels stylesheet` |
| 7 | Integration | `src/main.jsx` | Import tokens.css, layout.css, reels.css; mount `<StrictMode><App/></StrictMode>`. | All stylesheets loaded; app mounts. | (same) |
| 8 | Verify | Root | `npm run build` (frontend), `node --check` (backend). | Clean build; valid backend syntax; zero legacy violations. | `chore: verify frontend build and backend syntax` |
