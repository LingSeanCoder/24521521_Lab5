# Homework 1 · `#JusticeForHimassTanVuu` — Telemetry Reels Platform

Take-Home Capstone (20% weight) — **UIT // S3T Lab 5**. A 60fps handcam POV evidence archive with a
frame-recoil telemetry HUD and an idempotent atomic `$inc` petition, built with **React 19 + Vite 8**
on the frontend and **Express 5 + Mongoose 8** on the backend.

> Academic reconstruction. The Sept 23, 2026 ban timeline and its telemetry are fictional case data
> created for this assignment; no real person is accused of anything.

---

## Overview

The platform replays six evidence reels from the `#JusticeForHimassTanVuu` appeal. Each reel is a
full-viewport vertical snap card with the clip, the three graded telemetry metrics (`fps`,
`verticalRecoilDeg`, `syncOffsetMs`), a pure-CSS ticker carrying the case date and the timeline note,
and an **Endorse** action that maps to one durable signature per voter.

| Layer | Stack | Responsibility |
|-------|-------|----------------|
| Feed UI | React 19, Vite 8 | `100dvh` scroll-snap feed, `IntersectionObserver` playback, HUD, filters |
| Data client | Fetch + `AbortController` | `fetchReels`, `endorseReel`, deterministic `voterHash` |
| API | Express 5 | `/api/v2/reels`, `/api/v2/reels/:id/endorse`, `/health` |
| Persistence | Mongoose 8 | `TelemetryReel` + `AppealSignature` (compound unique index) |
| Demo DB | `mongodb-memory-server` | Zero-config Mongo when `MONGODB_URI` is absent |

## Architecture Highlights

- **60fps reels feed** — `.reels-feed` is `height: calc(100dvh - 64px)` with
  `scroll-snap-type: y mandatory`; every card is `scroll-snap-align: start` + `scroll-snap-stop: always`.
  Playback is driven by one `IntersectionObserver({ threshold: 0.75 })` per card, calling the guarded
  `videoRef.current?.play().catch(() => {})` on entry, `pause()` offscreen, and `observer.disconnect()`
  on unmount.
- **Recoil Telemetry HUD** — purely presentational overlay with the three metrics plus a native
  `@keyframes` marquee (duplicate track `aria-hidden`, full stop under `prefers-reduced-motion`).
- **Zero-effect derived filtering** — `reels.filter(...)` runs during render; the only effects are the
  `AbortController` fetch and the observer. No `filteredReels` state, no mirror list.
- **Resilient demo** — if the API is down, the feed renders `FALLBACK_REELS` with a subtle offline
  banner, so the UI never white-screens in front of a reviewer.
- **Idempotent endorsement** — `AppealSignature.create()` runs first; the compound unique index
  `{ reelId: 1, voterHash: 1 }` makes a second vote impossible, and Mongo's `E11000` becomes
  `409 Conflict` while the atomic `$inc` keeps the counter exact under concurrency.
- **One command** — root `npm run dev` starts Vite **and** the API; if no `MONGODB_URI` exists the API
  boots a throwaway in-memory MongoDB and seeds it automatically.

## Directory Tree

```
Hw1/
├── project-rules.md
├── TASK_DECOMPOSITION.md
├── README.md
├── package.json            # root workspace + dev orchestration
├── vite.config.js
├── index.html
├── public/
│   └── videos/             # bundled reel-01..06.mp4 (offline playback)
├── screenshots/            # localhost demo captures for the report
├── server/
│   ├── package.json
│   ├── config/
│   │   ├── db.js
│   │   └── demoDb.js       # in-memory Mongo bootstrap for the demo
│   ├── models/
│   │   ├── TelemetryReel.js
│   │   └── AppealSignature.js
│   ├── routes/
│   │   └── reels.js
│   ├── seed.js
│   └── server.js
└── src/
    ├── data/
    │   └── fallbackReels.js
    ├── services/
    │   └── reelsApi.js
    ├── styles/
    │   ├── tokens.css
    │   └── telemetryReels.css
    ├── components/
    │   ├── FilterBar.jsx
    │   ├── RecoilTelemetryHud.jsx
    │   ├── TelemetryReelCard.jsx
    │   └── TelemetryReelsFeed.jsx
    ├── App.jsx
    └── main.jsx
```

## API Contract

Base URL: `http://localhost:5000`.

### `GET /api/v2/reels`

Optional query params `playerTag` (`Himass` | `TanVuu`) and `tournamentStage`
(`Group Stage` | `Playoffs` | `Grand Finals`). Sorted `createdAt: -1`, `.lean()` documents.

```bash
curl "http://localhost:5000/api/v2/reels?playerTag=Himass&tournamentStage=Playoffs"
```

```json
[
  {
    "_id": "66f1a1b2c3d4e5f601234567",
    "title": "Grand Final Qualifier — 0.4° Recoil Drift at 240fps",
    "playerTag": "Himass",
    "tournamentStage": "Playoffs",
    "videoUrl": "https://…/ForBiggerEscapes.mp4",
    "timelineNote": "…",
    "caseDate": "2026-09-23",
    "telemetry": { "fps": 239.4, "verticalRecoilDeg": 0.42, "syncOffsetMs": 12 },
    "endorsements": 128,
    "createdAt": "2026-09-23T09:12:00.000Z",
    "updatedAt": "2026-09-23T09:12:00.000Z"
  }
]
```

### `PATCH /api/v2/reels/:id/endorse`

Body `{ "voterHash": "<hash>" }` **or** header `x-voter-hash: <hash>`.

| Status | Body | Meaning |
|--------|------|---------|
| `200` | updated reel document | Signature stored, `endorsements` incremented by exactly 1 |
| `400` | `{ "error": "Invalid reel id" }` | `:id` is not a valid ObjectId |
| `400` | `{ "error": "voterHash is required" }` | Neither body nor header supplied a hash |
| `404` | `{ "error": "Reel not found" }` | No such reel (orphan signature rolled back) |
| `409` | `{ "error": "Duplicate endorsement detected", "code": "E11000" }` | This voter already signed this reel |

```bash
# first vote → 200 and counter +1
curl -X PATCH http://localhost:5000/api/v2/reels/<id>/endorse \
  -H "Content-Type: application/json" -d "{\"voterHash\":\"demo-voter\"}"

# same voter, same reel → 409, counter unchanged
curl -i -X PATCH http://localhost:5000/api/v2/reels/<id>/endorse \
  -H "Content-Type: application/json" -d "{\"voterHash\":\"demo-voter\"}"
```

### `GET /health`

```json
{ "status": "ok", "db": "connected", "mode": "in-memory" }
```

## Environment Variables

| Variable | Scope | Default | Description |
|----------|-------|---------|-------------|
| `VITE_API_BASE_URL` | frontend | `http://localhost:5000` | API base URL |
| `MONGODB_URI` | backend | _(unset)_ | Real MongoDB connection string; when set, the in-memory demo DB is skipped |
| `PORT` | backend | `5000` | API port |
| `AUTO_SEED` | backend | `false` | With a real `MONGODB_URI`, seed automatically on boot |
| `ALLOW_IN_MEMORY_DB` | backend | `true` | Set `false` to fail fast instead of booting the demo DB |

Create `server/.env` only if you want a real database:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/h4tv
PORT=5000
```

## Setup & Run (localhost)

```bash
cd Hw1
npm install     # installs the root app and the server workspace
npm run dev     # Vite on http://localhost:5173 + API on http://localhost:5000
```

`npm run dev` prints both logs. First boot without `MONGODB_URI` downloads the MongoDB binary for
the in-memory demo DB (one time only, ~880 MB, a few minutes depending on connection) and caches the
usable `mongod` in `.cache/mongodb-bin/`. On later runs — and even after re-installing
`node_modules` — that cached binary is reused, so startup is immediate. The six reels are seeded
automatically.

Other scripts:

```bash
npm run build          # production build → dist/
npm run preview        # preview the production build
npm run seed           # re-run the idempotent seed (safe to repeat)
npm run start:api      # API only, no Vite
```

If you use a real MongoDB instead of the demo DB:

```bash
cd server && npm run seed   # upsert the six reels
```

## Demo Script (for the report)

1. `npm run dev` → open `http://localhost:5173`. The header shows **API LIVE** and the reel counter.
2. Scroll the feed: each reel snaps full-height, autoplays muted at 75% visibility, and pauses when it
   leaves the viewport. Point out the HUD (`fps`, `verticalRecoilDeg`, `syncOffsetMs`) and the ticker
   carrying `2026-09-23` + the timeline note.
3. Press **Endorse** on a reel: the counter increments, the button locks to `ENDORSED`, and the status
   line announces the new total.
4. Press it again (or reload and press): the API answers `409 E11000` — the button reports
   "Already signed — duplicate blocked by E11000" and the counter does **not** move.
5. Toggle **Mute/Unmute** and show `aria-pressed` flipping in DevTools.
6. Filter by `Himass` + `Playoffs`: the list shrinks instantly with no extra network call or effect.
7. Stop the API (`Ctrl+C` on the api task) and reload: the feed still renders from
   `FALLBACK_REELS` with the offline banner.
8. For the API evidence, run the two `curl` calls above: `200` then `409`.

## Bundled Video Clips

The six exhibits stream from `public/videos/reel-01.mp4 … reel-06.mp4` (served at `/videos/...`), so
playback works offline during the demo. They are small CC0/sample clips (Big Buck Bunny, Sintel,
Jellyfish, MDN "flower", W3C "movie_300") used as stand-in POV footage for the academic
reconstruction. To use real evidence, replace the files in `public/videos/` or change `videoUrl` in
`server/seed.js` and `src/data/fallbackReels.js`. If a clip cannot load, the card falls back to its
gradient telemetry poster while keeping all metadata and controls usable.

## Demo Screenshots

Captured from `http://localhost:5173` with the API live (`screenshots/`):

| File | Shows |
|------|-------|
| `screenshots/mobile-live.png` | Mobile 390×844 feed, API LIVE pill, HUD + marquee, Endorse 342 |
| `screenshots/mobile-409-duplicate.png` | Duplicate endorsement blocked by `E11000` / HTTP 409, counter unchanged |
| `screenshots/mobile-filtered.png` | Zero-effect derived filtering: `Himass` + `Playoffs` → 1 exhibit |
| `screenshots/mobile-offline.png` | API stopped: fallback archive with offline banner |
| `screenshots/desktop-live.png` | Desktop 1440×900 layout with the 560px feed column |

## Known Notes

- `npm audit` reports advisories inside the `mongodb` driver bundled by `mongoose@8`. The fix is a
  breaking upgrade to Mongoose 9, which this assignment forbids (Mongoose 8 is a grading
  requirement), so the dependency is intentionally pinned to the 8.x line.
- The in-memory demo DB is throwaway: restarting the API resets endorsements to the seeded values.

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| Port 5000 or 5173 already in use | Kill the old process, or set `PORT` / `server.port` |
| In-memory Mongo download blocked | Set `MONGODB_URI` to a local/Atlas database, or `ALLOW_IN_MEMORY_DB=false` to fail fast. A binary placed in `.cache/mongodb-bin/mongod.exe` is reused without downloading |
| Videos do not play | Confirm `public/videos/reel-0*.mp4` exist; the card keeps its poster fallback if they are missing |
| Endorse always 409 on reload | Expected: the voter hash is stored in `localStorage`, so the browser is the same voter |
| Endorse disabled with "Offline archive" | The API is not reachable; start `npm run dev` and reload |
| Want a fresh voter | DevTools → Application → Local Storage → delete `h4tv_voter_hash` and `h4tv_endorsed_reels` |

See [`project-rules.md`](./project-rules.md) for the binding engineering laws and
[`TASK_DECOMPOSITION.md`](./TASK_DECOMPOSITION.md) for the phase-by-phase WBS.
