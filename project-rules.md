# Project Rules — UIT S3T Lab 5 Part 1

Strict engineering laws for the React 19 + Vite setup covering Exercise 0.1 (Pure `useReducer` & Split Context) and Exercise 0.2 (Zero-Effect Pagination & Container Queries).

---

## 1. Pure Reducer Law

`appReducer(state, action)` MUST be 100% pure:

- **Immutable updates only** — never mutate `state` directly; return new objects/arrays (spread, `slice`, `filter`, `map`).
- **Zero DOM access** — no `document`, `window`, or element references inside the reducer.
- **Zero `localStorage`** — no reads/writes to `localStorage` or `sessionStorage` inside the reducer.
- **Zero side-effects** — no API calls, timers, `console.log`, `Math.random()`, or date access.
- **Deterministic** — same `(state, action)` input always produces the same output.
- Action shape: `{ type: string, payload?: any }`.

## 2. Split Context Law

Split the monolithic context into two isolated contexts:

- **`AppStateContext`** — provides `{ state }` only. State-only consumers re-render only when state changes.
- **`AppDispatchContext`** — provides `{ dispatch }` only. Dispatch-only consumers never re-render on state updates.
- **`AppProvider`** composes both:

```jsx
<AppStateContext.Provider value={state}>
  <AppDispatchContext.Provider value={dispatch}>
    {children}
  </AppDispatchContext.Provider>
</AppStateContext.Provider>
```

- Never export a single combined context value `{ state, dispatch }` from one context.

## 3. Zero-useEffect Law for Derived State

Paginated slices (`visibleItems`) and derived totals (`totalPages`) MUST be computed purely during render:

- Never store `visibleItems` or `totalPages` in `useState` and sync them via `useEffect`.
- No `useEffect(() => { setVisibleItems(...) }, [...])` patterns.

Derivation (render-time, pure):

```jsx
const totalPages = Math.ceil(clips.length / pageSize) || 1;
const startIdx = (page - 1) * pageSize;
const visibleItems = clips.slice(startIdx, startIdx + pageSize);
```

## 4. Legacy Bug Prevention

| Rule | Correct | Wrong |
|------|---------|-------|
| Class attribute | `className="..."` | `class="..."` (ignored by React) |
| Array state init | `useState([])` | `useState()` / `useState(null)` for lists |
| List keys | `key={clip._id}` | index, random, or missing keys |
| Theme sync | `document.documentElement.dataset.theme = state.theme` | inverted logic (`theme === 'dark' ? 'light' : 'dark'`) |

Theme sync (clean, non-inverted):

```jsx
document.documentElement.dataset.theme = state.theme; // 'dark' | 'light'
```

## 5. Modern Responsive CSS Law

- **No rigid `800px` fixed-width containers.**
- Use **`100dvh`** for full-viewport-height layouts (safe for mobile URL bars).
- Use **CSS container queries**:

```css
.evidence-container {
  container-type: inline-size;
  container-name: evidence-grid;
}

@container (max-width: 640px) {
  .evidence-container { ... }
}
```

- All interactive controls minimum **44px × 44px** touch targets.
- Prefer relative units (`rem`, `%`, `dvh`) over fixed `px` where fluidity matters.

## 6. Code Style & Git Convention

- **ES6+ JSX:** arrow functions, destructuring, template literals, optional chaining.
- **Descriptive identifiers:** `visibleItems`, `startIdx`, `pageSize` — avoid `data`, `items`, `x`.
- **Concise comments:** explain *why*, not *what*.
- **Conventional Commits**, grouped by file layer:

```
docs:          documentation
build:         scaffolding & tooling
feat(ex1):     Exercise 0.1 source
fix(ex1):      Exercise 0.1 bug fixes
feat(ex2):     Exercise 0.2 source
fix(ex2):      Exercise 0.2 bug fixes
chore:         misc maintenance
```

Example: `feat(ex1): add pure appReducer and split AppStateContext/AppDispatchContext`
