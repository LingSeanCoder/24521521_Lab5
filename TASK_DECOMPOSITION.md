# Task Decomposition — UIT S3T Lab 5 Part 1

Work Breakdown Structure (WBS) for the React 19 + Vite project.

## WBS Table

| Phase | Milestone | File Paths | Responsibilities | Acceptance Criteria | Commit Scope |
|-------|-----------|------------|------------------|---------------------|--------------|
| **Phase 1** | Documentation | `project-rules.md`, `TASK_DECOMPOSITION.md`, `README.md` | Define engineering laws, WBS, project overview, architecture highlights, setup/run commands | All 3 Markdown files exist, reviewed, and consistent with project-rules laws | `docs:` |
| **Phase 2** | Project Scaffolding | `package.json`, `vite.config.js`, `index.html`, `eslint.config.js`, `.gitignore`, `src/main.jsx`, `src/App.jsx` (scaffold), `src/assets/` | Initialize Vite + React 19 project, install dependencies, configure entry points and linting | `npm install` succeeds; `npm run dev` starts on localhost; `npm run build` emits `dist/` | `build:` |
| **Phase 3** | Ex 0.1 Core — Pure Reducer & Split Context | `src/reducer/appReducer.js`, `src/context/AppProvider.jsx`, `src/context/AppStateContext.jsx`, `src/context/AppDispatchContext.jsx` | Implement pure `appReducer(state, action)`; split contexts; initial state `{ theme: 'dark', activeTab: 'reels' }` | Reducer is pure (no DOM, no `localStorage`, no side-effects); two contexts exported; `AppProvider` wires both | `feat(ex1):` |
| **Phase 4** | Ex 0.1 UI — Theme Toggle & Tabs | `src/components/ThemeToggle.jsx`, `src/components/TabNav.jsx`, `src/pages/Reels.jsx`, `src/pages/Evidence.jsx` | Fix `class=` → `className`; sync `document.documentElement.dataset.theme` without inverted logic; wire `useReducer` + `useContext` | Theme toggles dark/light correctly; active tab persisted via reducer; no reducer side-effects; no `class=` typos | `feat(ex1):` |
| **Phase 5** | Ex 0.2 Core — Zero-Effect Pagination | `src/components/EvidenceGrid.jsx`, `src/components/EvidenceCard.jsx` | Pure render-time derivation of `totalPages`, `startIdx`, `visibleItems`; `useState([])` initialization; `key={clip._id}` | No `useEffect` for pagination; `visibleItems` derived during render; stable card keys; `totalPages = Math.ceil(clips.length / pageSize) \|\| 1` | `feat(ex2):` |
| **Phase 6** | Ex 0.2 Responsive — Container Queries & Touch Targets | `src/assets/css/app.css`, `src/assets/css/evidence.css` | Replace rigid `800px` containers with `100dvh`; `@container` queries (`container-type: inline-size`); min `44×44px` touch targets | Layout responds via container queries; all buttons ≥ 44px × 44px; `100dvh` used for full-height sections | `feat(ex2):` |
| **Phase 7** | App Assembly & Verification | `src/App.jsx`, `src/main.jsx`, root `README.md` | Wire Ex 0.1 + Ex 0.2 under `<AppProvider>`; add navigation between Reels and Evidence grids; run lint + build | Full app assembles without errors; `npm run build` passes; split-context + zero-effect laws hold end-to-end | `feat:` |

## Commit Message Convention

Format: `<type>(<scope>): <description>`

Valid scopes: `docs`, `build`, `ex1`, `ex2`.

Example: `feat(ex1): add pure appReducer with split AppStateContext and AppDispatchContext`
