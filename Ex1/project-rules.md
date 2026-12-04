# Project Rules — UIT S3T Lab 5 (Part 1) · Ex1

Strict engineering laws for the React 19 + Vite project. These rules are enforced for every source file created in later phases.

---

## 1. Pure Reducer Law

`appReducer(state, action)` MUST be 100% pure:

- **Immutable updates only** — never mutate `state` directly; always return a new state object/array.
- **Zero DOM access** — no `document`, `window`, or browser APIs inside the reducer.
- **Zero `localStorage`** — never read/write `localStorage` inside the reducer.
- **Zero side-effects** — no `fetch`, `setTimeout`, `console.log` for business logic, or impure calls.
- **Deterministic** — same input must always produce the same output.

```js
// ✅ Compliant — pure
case 'SET_THEME':
  return { ...state, theme: action.payload };

// ❌ Forbidden — impure
case 'SET_THEME':
  localStorage.setItem('theme', action.payload);            // forbidden
  document.documentElement.dataset.theme = action.payload;  // forbidden
  return { ...state, theme: action.payload };
```

Side-effects (theme persistence, DOM sync) belong in event handlers / component lifecycle — never inside the reducer.

---

## 2. Split Context Law

Separate concerns into two contexts so dispatch-only consumers do **not** re-render when state changes:

- `AppStateContext` — provides `{ state }` only. Consumers re-render on state change.
- `AppDispatchContext` — provides `{ dispatch }` only. Consumers never re-render on state change.

```jsx
export const AppStateContext = createContext(null);
export const AppDispatchContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, {
    theme: 'dark',
    activeTab: 'reels',
  });

  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>
        {children}
      </AppDispatchContext.Provider>
    </AppStateContext.Provider>
  );
}
```

---

## 3. Zero-useEffect Law for Derived State

Never store paginated slices or `totalPages` in `useState` synced via `useEffect`. Compute them purely during render.

```js
// ✅ Compliant — derived at render time, zero useEffect
const totalPages = Math.ceil(clips.length / pageSize) || 1;
const startIdx = (page - 1) * pageSize;
const visibleItems = clips.slice(startIdx, startIdx + pageSize);

// ❌ Forbidden — derived state in useState + useEffect
const [visibleItems, setVisibleItems] = useState([]);
useEffect(() => {
  setVisibleItems(clips.slice(startIdx, startIdx + pageSize));
}, [clips, page, pageSize]);
```

---

## 4. Legacy Bug Prevention

- Always use `className` — never `class=` (typos break React).
- Initialize array states with `useState([])` — never `useState()` or `useState(null)` for lists.
- Bind stable keys on mapped lists: `key={clip._id}` — never index or random keys.
- Sync `document.documentElement.dataset.theme` cleanly **without inverted logic**:
  - `dataset.theme = state.theme` where `'dark'` → dark mode, `'light'` → light mode.
  - Do NOT invert (e.g., do not set `'light'` when `theme === 'dark'`).

---

## 5. Modern Responsive CSS Law

- No rigid `800px` fixed containers.
- Use `100dvh` for full-viewport height (accounts for mobile browser UI).
- Use CSS container queries: `container-type: inline-size` on container elements; `@container` breakpoints for layout adaptation.
- Minimum touch targets: all interactive controls ≥ `44px × 44px`.
- Prefer relative units (`rem`, `em`, `%`, `vh`, `dvh`) over fixed `px` where fluidity matters.

---

## 6. Code Style & Git Convention

- Clean ES6+ JSX; descriptive identifiers (e.g., `visibleItems`, `startIdx`, `appReducer`).
- Concise, intent-revealing comments only; no obvious commentary.
- Conventional Commits grouped by file layer, e.g.:
  - `feat(docs): add project-rules.md`
  - `feat(context): split AppStateContext and AppDispatchContext`
  - `fix(ui): replace class= with className and fix dataset.theme inversion`
  - `style(css): adopt 100dvh, @container queries, 44x44 touch targets`
- Commit per logical layer (docs → context → reducer → components → styles → app assembly).
