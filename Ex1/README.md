# UIT // S3T Lab 5 (Part 1) · Ex1

React 19 + Vite project for the Smart Software System Team (S3T), UIT–VNUHCM, Lab 5 Part 1.

## Overview

This repository covers **Exercise 0.1** and **Exercise 0.2** of S3T Lab 5 Part 1, refactoring legacy React patterns into modern React 19 idioms:

- **Exercise 0.1 — Pure `useReducer` & Split Context:** Replacing a monolithic `FormContext` with split `AppStateContext` / `AppDispatchContext`, fixing legacy bugs (`class=` typo, inverted `dataset.theme` toggle), and enforcing a pure reducer with zero side-effects.
- **Exercise 0.2 — Zero-Effect Pagination & Container Queries:** Deriving pagination slices at render time (no `useEffect` sync), using `useState([])` initialization, stable `key={clip._id}`, `100dvh`, CSS `@container` queries, and `44 × 44px` touch targets.

## Architecture Highlights

- **Split Context:** `AppStateContext` (state) and `AppDispatchContext` (dispatch) are separate providers, so dispatch-only consumers do not re-render on state updates.
- **Zero-Effect Derivation:** Pagination slices (`visibleItems`, `totalPages`) are computed purely during render — never stored in `useState` and synced via `useEffect`.
- **Pure Reducer:** `appReducer` is 100% pure (immutable, zero DOM / `localStorage` / side-effects).
- **Modern Responsive CSS:** `100dvh` viewport units, container queries (`container-type: inline-size`), and minimum `44 × 44px` touch targets.

## Directory Tree

```
ex1/
├── README.md
├── TASK_DECOMPOSITION.md
├── project-rules.md
├── index.html
├── package.json
├── vite.config.js
├── eslint.config.js
├── public/
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── context/
    │   └── AppContext.jsx        # AppStateContext + AppDispatchContext
    ├── reducer/
    │   └── appReducer.js         # Pure appReducer
    ├── components/
    │   ├── ThemeToggle.jsx
    │   ├── TabNav.jsx
    │   ├── EvidenceGrid.jsx      # Zero-effect pagination
    │   └── EvidenceCard.jsx
    └── assets/
```

> Source files under `src/` are scaffolded in later phases per `TASK_DECOMPOSITION.md`; this session only creates the three Markdown documentation files.

## Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Start dev server (http://localhost:5173)
npm run dev

# 3. Build for production
npm run build
```

## Conventional Commits

Commits follow `type(scope): description`, grouped by file layer:

- `feat(docs): …`
- `feat(context): …`
- `feat(reducer): …`
- `feat(ui): …`
- `style(css): …`
- `feat(app): …`
- `chore: …`

See `project-rules.md` for the full set of engineering laws.
