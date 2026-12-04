# Task Decomposition — UIT S3T Lab 5 (Part 1) · Ex1

Work Breakdown Structure (WBS) mapping Phase 1 (Docs) through Phase 7 (App Assembly).

| Phase | Step | File Path | Responsibilities | Acceptance Criteria | Commit Scope |
|-------|------|-----------|------------------|---------------------|--------------|
| 1 | Docs | `project-rules.md` | Define strict engineering laws: Pure Reducer, Split Context, Zero-Effect Derived State, Legacy Bug Prevention, Modern Responsive CSS, Code Style & Git Convention. | All six laws documented with compliant / non-compliant code snippets. | `feat(docs): add project-rules.md` |
| 1 | Docs | `TASK_DECOMPOSITION.md` | Create WBS table mapping phases, exact file paths, responsibilities, acceptance criteria, and commit scopes. | Table covers Phases 1–7 with exact paths and measurable acceptance criteria. | `feat(docs): add TASK_DECOMPOSITION.md` |
| 1 | Docs | `README.md` | Project overview, architecture highlights (Split Context + Zero-Effect Derivation), directory tree, setup/run commands (`npm install`, `npm run dev`, `npm run build`). | README renders; install/dev/build commands documented and accurate. | `feat(docs): add README.md` |
| 2 | Context | `src/context/AppContext.jsx` | Create `AppStateContext` and `AppDispatchContext`; `AppProvider` using `useReducer(appReducer, initialState)`. | Split providers present; dispatch-only consumers do not re-render on state updates. | `feat(context): create split AppStateContext and AppDispatchContext` |
| 3 | Reducer | `src/reducer/appReducer.js` | Implement pure `appReducer(state, action)` handling `SET_THEME`, `SET_ACTIVE_TAB`, etc. | 100% pure: immutable updates, zero DOM / `localStorage` / side-effects. | `feat(reducer): implement pure appReducer` |
| 4 | Components | `src/components/*.jsx` | Build presentational components (theme toggle, tab nav, evidence grid/card, pagination). | `className` used everywhere; `key={clip._id}` on lists; touch targets ≥ 44×44px. | `feat(ui): build presentational components` |
| 5 | Styles | `src/index.css` (+ component CSS) | Apply `100dvh`, `container-type: inline-size`, `@container` queries; remove rigid `800px` containers. | No fixed 800px container; responsive via container queries; touch targets ≥ 44×44px. | `style(css): adopt 100dvh and @container queries` |
| 6 | App Assembly | `src/App.jsx` + `src/main.jsx` | Wire `AppProvider`, routes/tabs, mount to DOM; sync `document.documentElement.dataset.theme` cleanly (no inversion). | Theme toggles `dataset.theme` correctly; app mounts; zero legacy bugs (`class=`, inverted theme). | `feat(app): assemble App.jsx and wire providers` |
| 7 | Verify | Root | Run `npm install`, `npm run dev`, `npm run build`; review against `project-rules.md`. | Dev server runs; production build succeeds; zero rule violations. | `chore: verify build and rules compliance` |

> **Scope note for this session:** Only the three Markdown files in Phase 1 are created now. Source code under `src/` (Phases 2–7) is intentionally not created or modified yet.
