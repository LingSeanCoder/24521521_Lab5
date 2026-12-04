# Project Rules — UIT S3T Lab 5 (Part 1) · Ex3

Strict engineering laws for the React 19 + Vite + Express 5 + Mongoose 8 project, covering Exercise 0.1, 0.2, 1.1, 1.2, 2.1 and 2.2.

---

## 1. Pure Reducer Law
`appReducer(state, action)` MUST be 100% pure: immutable updates, zero DOM access, zero `localStorage`, zero side-effects, deterministic.

## 2. Split Context Law
Separate `AppStateContext` (state) and `AppDispatchContext` (dispatch) so dispatch-only consumers don't re-render on state updates.

## 3. Zero-useEffect Law for Derived State
Never store paginated slices or `totalPages` in `useState` synced via `useEffect`; compute purely during render.

## 4. Legacy Bug Prevention
Always `className` (never `class=`); `useState([])` for arrays; `key={clip._id}`; sync `dataset.theme` without inverted logic.

## 5. Modern Responsive CSS Law
No rigid `800px` containers; `100dvh`, CSS `@container` queries, `44px × 44px` touch targets.

## 6. Reels Frontend Laws (Exercise 1.1)
`100dvh` + `scroll-snap-type: y mandatory` + `object-fit: cover`; `IntersectionObserver({ threshold: 0.75 })` with `play().catch(() => {})`, offscreen `pause()`, mandatory `observer.disconnect()`; no `react-ticker`, no MUI v4; native `@keyframes` marquee respecting `prefers-reduced-motion`.

## 7. Express 5 & Mongoose 8 Backend Laws (Exercise 1.2)
No Mongoose async callbacks; no obsolete connection flags; `endorsements: { type: Number, default: 0, min: 0 }`; atomic `$inc` via `findByIdAndUpdate(..., { $inc: { endorsements: 1 } }, { new: true, runValidators: true })`.

## 8. Code Style & Git Convention
Clean ES6+ JSX, descriptive identifiers, concise comments, Conventional Commits grouped by file layer.

---

## 9. Real-Time Frontend Laws (Exercise 2.1)

- **Zero WebSocket Leaks:** Restrict `useRealtimeRoom` `useEffect` dependencies strictly to `[roomId]`. Always clean up with:
  - `channel.unbind_all()`
  - `client.unsubscribe(...)`
  - `client.disconnect()`
- **Zero Hardcoded Secrets:** Never hardcode Pusher or Firebase keys in source files; load exclusively via `import.meta.env.VITE_*`.
- **Firebase v10+ Modular SDK Only:** Strictly forbid the legacy Firebase v8 namespace (`firebase.auth()`, `firebase.initializeApp()`). Use tree-shakable modular imports: `initializeApp`, `getAuth`, `GoogleAuthProvider`, `signInWithPopup`, `signOut`, `onAuthStateChanged`.

---

## 10. Real-Time Backend & Security Laws (Exercise 2.2)

- **Normalized Message Schema:** Enforce structured `roomId`, `senderUid`, `senderName`, `role`, `text`, and `timestamps: true` (zero unvalidated free-form fields).
- **MongoDB Change Streams:** Watch `Message.watch([{ $match: { operationType: 'insert' } }])` and broadcast `doc._id.toString()` alongside `text`, `senderName`, and `createdAt` so React receives stable `_id` keys.
- **Server-Side Token Verification:** Protect message write/read endpoints with Firebase Admin ID token verification middleware (`Authorization: Bearer <token>`), loading all Pusher & Firebase Admin secrets via `process.env`.
