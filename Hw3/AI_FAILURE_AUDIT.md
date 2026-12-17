# AI Failure Audit Log — Homework 3

**Deliverable Weight: 15% of Capstone Grade**

This document records every hallucination, bug, security lapse, and architectural deviation caught during implementation and code review. It is a **living audit log** — append entries as you discover them. Do not sanitize; the grade rewards honesty and rigor.

---

## Pre-Check Checklist (High-Risk Traps)

*Complete this table BEFORE writing code. Mark `✓` when verified in your implementation, `✗` if the trap was hit, and note the Fix/Entry ID.*

| # | Trap Category | Description | Verified? | Fix / Entry ID |
|---|---------------|-------------|-----------|----------------|
| 1 | **Mongoose 8** | Obsolete flags `useNewUrlParser`, `useUnifiedTopology`, `useCreateIndex`, `useFindAndModify` used in `mongoose.connect()` | | |
| 2 | **Mongoose 8** | Callback-style `Model.find({}, cb)` instead of `await Model.find().lean()` | | |
| 3 | **Express 5** | Missing `try/catch` in async route handlers | | |
| 4 | **Express 5** | Error middleware doesn't return clean JSON (leaks stack in production) | | |
| 5 | **WebSocket Leak** | `new Pusher()` called inside message effect / room switch effect (creates multiple sockets) | | |
| 6 | **WebSocket Leak** | Channel subscription effect missing cleanup `unsubscribe` / `unbind_all` | | |
| 7 | **WebSocket Leak** | Pusher client not stored in ref, recreated on re-render | | |
| 8 | **Firebase v10+** | v8 namespace calls: `firebase.auth()`, `firebase.initializeApp()`, `firebase.firestore()` | | |
| 9 | **Firebase v10+** | Missing modular imports: `getAuth`, `GoogleAuthProvider`, `signInWithPopup`, `signOut`, `onAuthStateChanged` | | |
| 10 | **Firebase v10+** | Bearer middleware doesn't return HTTP 401 on missing/malformed/invalid token | | |
| 11 | **Firebase v10+** | Middleware crashes on init when service account missing (should fail closed at request time) | | |
| 12 | **Security / Secret Leak** | Hardcoded API keys / Pusher secret / Firebase config in any `.js`/.`jsx` file | | |
| 13 | **Security / Secret Leak** | `.env`, `.env.local`, `server/.env` tracked by Git (not in `.gitignore`) | | |
| 14 | **Security / Secret Leak** | Firebase service account JSON committed | | |
| 15 | **CSS @container / A11y** | Drawer uses viewport `@media` instead of `@container chat (min-width: 600px)` | | |
| 16 | **CSS @container / A11y** | Contrast < 4.5:1 on chat bubbles or metadata (verify with tokens) | | |
| 17 | **CSS @container / A11y** | Touch targets < 44×44px on buttons/inputs | | |
| 18 | **CSS @container / A11y** | Missing `:focus-visible` outline ≥ 3px | | |
| 19 | **CSS @container / A11y** | Missing `aria-expanded` / `aria-controls` sync on drawer toggle | | |
| 20 | **CSS @container / A11y** | Message list not `role="log" aria-live="polite"` | | |
| 21 | **CSS @container / A11y** | Lighthouse Accessibility < 95 | | |

---

## Audit Log Entries

*Format: One row per finding. Append as you go.*

| ID | Phase / File | Category | AI Output / Hallucination | Root Cause & Evidence | Fix Applied | Verification Result |
|----|--------------|----------|---------------------------|----------------------|-------------|---------------------|
| A1 | | | | | | |
| A2 | | | | | | |
| A3 | | | | | | |
| A4 | | | | | | |
| A5 | | | | | | |
| A6 | | | | | | |
| A7 | | | | | | |
| A8 | | | | | | |
| A9 | | | | | | |
| A10 | | | | | | |
| A11 | | | | | | |
| A12 | | | | | | |
| A13 | | | | | | |
| A14 | | | | | | |
| A15 | | | | | | |
| A16 | | | | | | |
| A17 | | | | | | |
| A18 | | | | | | |
| A19 | | | | | | |
| A20 | | | | | | |

---

## Summary Metrics (to be filled at submission)

| Metric | Count |
|--------|-------|
| Total entries logged | |
| Critical (security / crash / data loss) | |
| Important (wrong behavior / a11y fail / WS leak) | |
| Minor (style / polish / non-blocking) | |
| Pre-check traps hit | |
| Pre-check traps passed | |

---

## Notes for Reviewer

- This audit log is **not** a post-hoc sanitized document. It must reflect real failures encountered.
- Entries should be specific: file, line (if applicable), exact wrong code vs correct code.
- "AI Output / Hallucination" = what the AI generated that was wrong.
- "Root Cause & Evidence" = why it was wrong (spec reference, error message, test failure).
- "Fix Applied" = the minimal change that corrected it.
- "Verification Result" = how you proved the fix works (test command, screenshot, DevTools observation).

**Honesty > Perfection.** A log with 20 real caught-and-fixed issues scores higher than an empty log claiming zero issues.
