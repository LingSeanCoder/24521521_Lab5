# Project Rules — Homework 1 · `#JusticeForHimassTanVuu` Telemetry Reels Platform

Take-Home Capstone (20% weight) for **UIT // S3T Lab 5**. Strict engineering laws for the
React 19 + Vite + Express 5 + Mongoose 8 stack. Every rule below is testable and maps to a
line of code in this repository.

---

## 1. Vertical Reels Feed Law (Frontend)

- **`100dvh` viewport unit only.** The feed MUST size itself with `100dvh` (never `100vh`)
  so mobile browser chrome never clips a reel:
  `.reels-feed { height: calc(100dvh - 64px); }`
- **Mandatory snap contract:** `scroll-snap-type: y mandatory` on the scroll container,
  `scroll-snap-align: start` + `scroll-snap-stop: always` on every `.reel-card`, and
  `overscroll-behavior-y: contain` so the page behind the feed never rubber-bands.
- **One reel = one viewport.** `.reel-card { position: relative; height: 100%; width: 100%; overflow: hidden; }`
  and `.reel-video { width: 100%; height: 100%; object-fit: cover; display: block; }`.
- **60fps playback driven by `IntersectionObserver`:** instantiate exactly once per card in
  `useEffect` with `{ threshold: 0.75 }`. When `entry.isIntersecting`, call the guarded
  `videoRef.current?.play().catch(() => {})` (autoplay rejection must never surface as an
  unhandled promise). When not intersecting, call `videoRef.current?.pause()`.
- **Deterministic teardown:** the effect cleanup MUST call `observer.disconnect()` — a
  surviving observer on an unmounted card is a leak and a stale-closure hazard.
- **No third-party ticker/video libraries.** No `react-ticker`, no MUI, no carousel package.

## 2. Recoil Telemetry HUD Law

- The HUD is **purely presentational** (`RecoilTelemetryHud.jsx` receives props, owns zero
  state) and always renders the three graded metrics: `fps`, `verticalRecoilDeg`,
  `syncOffsetMs`, each with a unit and a machine-readable label.
- The marquee ticker MUST be **pure CSS** (`@keyframes` + `transform: translateX(...)`),
  duplicated content for a seamless loop, with `aria-hidden="true"` on the duplicate track.
- **`prefers-reduced-motion: reduce`** MUST stop the animation and expose the full text
  statically. Motion is decoration, never the only carrier of information.
- HUD contrast MUST stay ≥ 4.5:1 for body text and ≥ 3:1 for large text over video (translucent
  surface + text shadow + backdrop blur are the allowed tools).

## 3. Zero-Effect Derived Filtering Law

- Evidence clips are filtered by `playerTag` (`All | Himass | TanVuu`) and `tournamentStage`
  (`All | Group Stage | Playoffs | Grand Finals`) **purely during render**:
  `const visibleReels = reels.filter(...)`.
- **Forbidden:** a second `useEffect` that writes a `filteredReels` state, `useState` mirrors of
  the source list, or duplicated derived state of any kind. Filter state is UI input; the list
  is a pure function of `(reels, playerTag, tournamentStage)`.
- Network fetching MUST use `AbortController`: the effect creates a controller, passes
  `signal` into `fetchReels({ signal })`, and the cleanup calls `controller.abort()` so
  StrictMode double-mounting and fast filter changes cannot race a stale response into state.
- If the API is unreachable, the feed MUST fall back to `FALLBACK_REELS` and show a subtle
  offline banner. The demo never dies because a server is down.

## 4. Engineering Quality & Accessibility Law (WCAG 2.2 AA)

- Every interactive element is a semantic `<button type="button">` (never a clickable `<div>`),
  with an accessible name (`aria-label` or visible text).
- Toggle buttons expose state via `aria-pressed` (mute/unmute, active filters).
- Filter groups are wrapped in `role="group"` + `aria-label`.
- Minimum touch target **44 × 44 px** for every control (`min-width/min-height: var(--touch-target)`).
- Visible `:focus-visible` outline (≥ 2px, high contrast, never `outline: none` without a
  replacement).
- Lists use stable `key={reel._id}`. Array index keys are forbidden.
- Live feedback (endorse success, duplicate endorsement, offline mode) is announced through a
  `role="status"` / `aria-live="polite"` region.
- Video is `muted`, `playsInline`, `loop`, and starts muted so autoplay is policy-safe; the
  mute control is the user's explicit opt-in to audio.

## 5. Mongoose 8 Data Model Law

- `AppealSignature` MUST declare the compound unique index that makes endorsement idempotent
  at the database level:
  ```js
  appealSignatureSchema.index({ reelId: 1, voterHash: 1 }, { unique: true });
  ```
- `TelemetryReel.endorsements` is `{ type: Number, default: 0, min: 0 }` — never a raw `Number`
  that can drift negative.
- `timestamps: true` on every schema; `_id` is the only key React is allowed to use.
- **Zero legacy callbacks** (`Model.find({}, cb)` is forbidden) and **zero obsolete connection
  flags** (`useNewUrlParser`, `useUnifiedTopology`, `useCreateIndex`, `useFindAndModify` are
  forbidden). Mongoose 8 drivers are configured by the driver, not by hand.

## 6. Idempotent Atomic Endorse Law (Express 5)

- `PATCH /api/v2/reels/:id/endorse` validates `mongoose.Types.ObjectId.isValid(req.params.id)`
  and returns `400` for a malformed id.
- `voterHash` is read from `req.body.voterHash` or the `x-voter-hash` header; missing → `400`.
- **Order is law:** insert the `AppealSignature` **first**, then increment. The unique index is
  the concurrency guard; the counter is only touched after the guard passes.
- Increment MUST be atomic and validated:
  ```js
  await TelemetryReel.findByIdAndUpdate(
    req.params.id,
    { $inc: { endorsements: 1 } },
    { new: true, runValidators: true }
  );
  ```
- A duplicate key error (`err.code === 11000`) returns **HTTP 409 Conflict** with
  `{ error: 'Duplicate endorsement detected', code: 'E11000' }` and MUST NOT increment.
- A missing reel returns `404`; the insert for that reel is rolled back (delete the orphan
  signature) so the database never accumulates signatures for non-existent reels.
- Express 5 async handlers are wrapped in `try/catch`; unexpected errors go to the centralized
  error middleware, which always answers JSON.

## 7. Esports Case Verification Law

- All six reels are grounded in a single case timeline anchored to **Sept 23, 2026** (the ban
  ruling date). `caseDate` defaults to `'2026-09-23'` at the schema level, not only in seed data.
- Every clip carries a `timelineNote` explaining *what the telemetry proves* (recoil drift,
  frame desync, freeze frame) and the three telemetry numbers that support it.
- Seed data is **idempotent** (`updateOne(..., { $setOnInsert }, { upsert: true })`), so
  `npm run seed` can run any number of times without duplicating reels.
- Data is clearly labelled as a reconstruction for academic study; no real person is accused.

## 8. Runtime & Demo Law

- `npm install` once at the repository root installs both workspaces (root + `server`).
- `npm run dev` at the root MUST start the Vite dev server (`http://localhost:5173`) **and** the
  Express API (`http://localhost:5000`) together.
- If `MONGODB_URI` is absent, the API boots a throwaway in-memory MongoDB for the demo and
  auto-seeds it. If `MONGODB_URI` is present, that database is used instead and nothing is
  auto-seeded unless `AUTO_SEED=true`.
- The frontend MUST remain demoable with the API stopped (fallback dataset + offline banner).
- No hardcoded secrets. Configuration is `import.meta.env.VITE_*` on the client and
  `process.env` on the server.

## 9. Code Style & Git Convention

- Clean ES6+ / JSX, descriptive identifiers, comments only where intent is not obvious.
- Conventional Commits, grouped by layer: `docs:`, `chore:`, `feat(server):`, `feat(api):`,
  `feat(services):`, `style(reels):`, `feat(ui):`, `feat(app):`.
- No dead code, no commented-out blocks, no `console.log` in shipped components.
