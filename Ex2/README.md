# UIT // S3T Lab 5 (Part 1) · Ex2

React 19 + Vite frontend + Express 5 + Mongoose 8 backend for the Smart Software System Team (S3T), UIT–VNUHCM, Lab 5 Part 1.

## Overview

This project extends the Exercise 0.x foundation (Split Context + Zero-Effect Pagination) with:

- **Exercise 1.1 — 60fps Vertical Reels & IntersectionObserver:** Full-viewport vertical scroll-snap layout (`100dvh`, `scroll-snap-type: y mandatory`, `object-fit: cover`), video auto-play via `IntersectionObserver({ threshold: 0.75 })`, native CSS `@keyframes` marquee (no `react-ticker`, no MUI v4), and `44×44px` accessible touch targets.
- **Exercise 1.2 — Express 5 & Mongoose 8 Atomic `$inc`:** REST API with `GET /api/v2/reels`, `POST /api/v2/reels`, and `PATCH /api/v2/reels/:id/endorse` using atomic `$inc`; numeric `endorsements` schema (replacing legacy `likes: String`); `async/await` only (no Mongoose callbacks or obsolete connection flags).

## Architecture Highlights

- **Split Context:** `AppStateContext` + `AppDispatchContext`; dispatch-only consumers don't re-render on state updates.
- **Zero-Effect Derivation:** Pagination slices computed purely during render — no `useEffect` sync.
- **Reels Auto-Play:** `IntersectionObserver` threshold `0.75`, mandatory `observer.disconnect()` cleanup.
- **Atomic Endorsements:** `Reel.findByIdAndUpdate(id, { $inc: { endorsements: 1 } }, { new: true, runValidators: true })`.
- **Modern Responsive CSS:** `100dvh`, CSS container queries, `44×44px` touch targets.

## Directory Tree

```
Ex2/
├── README.md
├── TASK_DECOMPOSITION.md
├── project-rules.md
├── server/
│   ├── package.json
│   ├── server.js
│   ├── seed.js
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   └── Reel.js
│   └── routes/
│       └── reels.js
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── services/
    │   └── reelsApi.js
    ├── styles/
    │   ├── tokens.css
    │   ├── layout.css
    │   └── reels.css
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
        └── ReelsFeed.jsx
```

## Setup & Run

### Frontend (React 19 + Vite)

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build
```

### Backend (Express 5 + Mongoose 8)

```bash
cd server
npm install
# create server/.env with:
#   MONGODB_URI=mongodb://127.0.0.1:27017/s3t_lab5
#   PORT=5000
npm run seed
npm run dev      # http://localhost:5000
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v2/reels` | List all reels sorted by `createdAt` desc |
| `POST` | `/api/v2/reels` | Create a new reel (`201`) |
| `PATCH` | `/api/v2/reels/:id/endorse` | Atomic `$inc { endorsements: 1 }` |
| `GET` | `/health` | Health check |

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | — |
| `PORT` | Backend server port | `5000` |
| `VITE_API_BASE_URL` | Frontend API base URL | `http://localhost:5000` |

See `project-rules.md` for the full set of engineering laws.
