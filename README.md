# 24521521_Lab5 — UIT // S3T Lab 5 (Part 1)

Smart Software System Team (S3T) • UIT-VNUHCM • Lab 5 • Part 1

## Overview

Refactoring legacy React patterns into a modern React 19 + Vite architecture, covering two exercises:

- **Exercise 0.1: Pure `useReducer` & Split Context** — Bridging Lab 4 FormContext → refactoring legacy React 3 (`useState`) & React 6 (`useContext`) code. Replaces the monolithic context with split `AppStateContext` / `AppDispatchContext`, fixes legacy bugs (`class=` typo, inverted `dataset.theme` toggle, reducer side-effects), and enforces a pure `appReducer`.
- **Exercise 0.2: Zero-Effect Pagination & Container Queries** — Applying the zero-`useEffect` rule to refactor React 8 (Pagination) & React 7 (Responsive). Pagination slices derived at render time, `useState([])` initialization, stable `key={clip._id}`, `100dvh`, CSS `@container` queries, and `44×44px` touch targets.

## Architecture Highlights

| Principle | Implementation |
|-----------|----------------|
| Pure Reducer Law | `appReducer(state, action)` — immutable, zero DOM, zero `localStorage`, zero side-effects |
| Split Context Law | `AppStateContext` + `AppDispatchContext` — dispatch-only consumers never re-render on state updates |
| Zero-useEffect Derived State | `totalPages` / `visibleItems` computed purely during render — never synced via `useEffect` |
| Modern Responsive CSS | `100dvh`, `@container` (`container-type: inline-size`), min `44×44px` touch targets |
| Legacy Bug Prevention | `className` (not `class=`), `useState([])`, `key={clip._id}`, clean `dataset.theme` sync |

## Directory Tree

```text
24521521_Lab5/
├── README.md
├── project-rules.md
├── TASK_DECOMPOSITION.md
├── index.html
├── package.json
├── vite.config.js
├── eslint.config.js
├── .gitignore
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── assets/
│   │   └── css/
│   │       ├── app.css
│   │       └── evidence.css
│   ├── context/
│   │   ├── AppProvider.jsx
│   │   ├── AppStateContext.jsx
│   │   └── AppDispatchContext.jsx
│   ├── reducer/
│   │   └── appReducer.js
│   ├── components/
│   │   ├── ThemeToggle.jsx
│   │   ├── TabNav.jsx
│   │   ├── EvidenceGrid.jsx
│   │   └── EvidenceCard.jsx
│   └── pages/
│       ├── Reels.jsx
│       └── Evidence.jsx
```

> Source files are scaffolded per `TASK_DECOMPOSITION.md` Phases 2–7; this repo currently contains the documentation layer (Phase 1).

## Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Start dev server (http://localhost:5173)
npm run dev

# 3. Build for production
npm run build

# 4. Preview production build locally
npm run preview
```

### Scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve production build locally |
| `npm run lint` | Run ESLint |

## Commit Convention

Conventional Commits grouped by file layer:

```
docs:          documentation (project-rules, TASK_DECOMPOSITION, README)
build:         project scaffolding & tooling
feat(ex1):     Exercise 0.1 source (reducer, split context, theme/tabs)
fix(ex1):      Exercise 0.1 bug fixes
feat(ex2):     Exercise 0.2 source (pagination, container queries)
fix(ex2):      Exercise 0.2 bug fixes
chore:         misc maintenance
```

## Lab Info

- **Course:** Smart Software System Team (S3T)
- **University:** UIT - VNUHCM
- **Lab:** 5 • Part 1
- **Exercises:** 0.1 (State Management) • 0.2 (Derived State & Responsive)
