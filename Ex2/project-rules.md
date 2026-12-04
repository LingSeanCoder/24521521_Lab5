# Project Rules — UIT S3T Lab 5 (Part 1) · Ex2

Strict engineering laws for the React 19 + Vite + Express 5 + Mongoose 8 project, covering Exercise 0.1, 0.2, 1.1 and 1.2.

---

## 1. Pure Reducer Law

`appReducer(state, action)` MUST be 100% pure:

- **Immutable updates only** — never mutate `state`; always return a new object/array.
- **Zero DOM access**, **zero `localStorage`**, **zero side-effects**.
- **Deterministic** — same input always yields the same output.

---

## 2. Split Context Law

Separate `AppStateContext` (state) and `AppDispatchContext` (dispatch) so dispatch-only consumers do not re-render on state updates.

---

## 3. Zero-useEffect Law for Derived State

Never store paginated slices or `totalPages` in `useState` synced via `useEffect`. Compute them purely during render.

---

## 4. Legacy Bug Prevention

- Always use `className` (never `class=`).
- Initialize array states with `useState([])`.
- Bind stable keys: `key={clip._id}` (never array index).
- Sync `document.documentElement.dataset.theme` without inverted logic.

---

## 5. Modern Responsive CSS Law

- No rigid `800px` containers.
- Use `100dvh`, CSS `@container` queries (`container-type: inline-size`).
- Minimum `44px × 44px` touch targets for all interactive controls.

---

## 6. Reels Frontend Laws (Exercise 1.1)

- **Full-viewport vertical snapping:** Use `100dvh`, `scroll-snap-type: y mandatory`, and `object-fit: cover` on video elements.
- **Video auto-play lifecycle:** Managed strictly via `IntersectionObserver({ threshold: 0.75 })`:
  - `videoRef.current?.play().catch(() => {})` when intersecting.
  - `videoRef.current?.pause()` when offscreen.
  - Mandatory `observer.disconnect()` cleanup in the effect return.
- **Zero legacy UI dependencies:** NO `react-ticker`, NO MUI v4. Use native CSS `@keyframes` marquee (respecting `prefers-reduced-motion`) and semantic accessible `<button>` elements (`44×44px` minimum touch targets).

---

## 7. Express 5 & Mongoose 8 Backend Laws (Exercise 1.2)

- **Zero Mongoose legacy async callbacks:** `Model.find(..., cb)` is forbidden — always use `async/await`.
- **Zero obsolete Mongoose connection flags:** No `useNewUrlParser`, `useUnifiedTopology`, `useCreateIndex`, or `useFindAndModify`.
- **Strict numeric schema for counters:** `endorsements: { type: Number, default: 0, min: 0 }` (replacing legacy `likes: String`).
- **Concurrency safety:** Always use atomic
  `Reel.findByIdAndUpdate(id, { $inc: { endorsements: 1 } }, { new: true, runValidators: true })`
  to prevent read-modify-write race conditions.

---

## 8. Code Style & Git Convention

- Clean ES6+ JSX; descriptive identifiers; concise intent-revealing comments.
- Conventional Commits grouped by file layer:
  - `docs: extend rules, WBS, and README`
  - `feat(server): …`
  - `feat(api): …`
  - `feat(services): …`
  - `style(reels): …`
  - `feat(reels): …`
  - `feat(app): …`
- Commit per logical layer (docs → backend data → backend API → frontend API → frontend CSS → frontend components → integration).
