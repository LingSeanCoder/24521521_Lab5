# Project Rules — Homework 2 · Agentic WebMCP Evidence & Chat Copilot

Take-Home Capstone (20% weight). Dual-Interface Web App serving both **Human Users** and
**Browser AI Agents** through the imperative **W3C WebMCP 2026** draft API, built with
**React 19 + Vite 6 + Zod 3 + lucide-react**. Every rule below is testable and maps to shipped code.

---

## 1. Three Typed WebMCP Tools Law (Imperative API)

Every tool is a factory returning a plain descriptor `{ name, description, inputSchema, annotations,
readOnlyHint, execute }`. Names and hints are fixed:

| Tool | `readOnlyHint` | Purpose |
|------|----------------|---------|
| `queryEvidenceTelemetry` | `true` | Read fps stability, vertical weapon recoil, and desync telemetry. |
| `compareBanTimeline` | `true` | Compare official server ban log timestamps against 60fps handcam POV proof. |
| `draftCommunityAppeal` | `false` | Mutating tool: draft and commit an appeal only after HITL consent. |

- Each descriptor carries `readOnlyHint` both at top level and inside `annotations` for
  cross-draft compatibility.
- `inputSchema` MUST be a real JSON Schema object with `additionalProperties: false`.
- Every `execute(rawInput)` MUST validate independently with its Zod schema before touching data:
  - `queryEvidenceTelemetryZod`: `playerTag` enum `['Himass','TanVuu','All']` default `'All'`, optional `stage`.
  - `compareBanTimelineZod`: `playerTag` enum `['Himass','TanVuu']`, optional `clipId`.
  - `draftCommunityAppealZod`: `playerTag` enum, strict regex `clipId`, `subject` 5–120,
    `summary` 15–800, `evidenceRefs` (1–5 clip IDs), `.strict()` rejecting unknown keys.
- Validation failures throw a structured error with `name = 'WebMcpValidationError'`,
  `code = 'INVALID_INPUT'`, `tool`, and `issues`.
- Read-only tools MUST filter into new objects/arrays (never mutate source records) and return
  structured JSON including `query`, counts and `generatedAt`.

## 2. Clean Lifecycle & Fallback Guard Law

- Runtime detection is feature detection, never UA sniffing:
  `const isSupported = typeof navigator !== 'undefined' && 'modelContext' in navigator;`
- Registration lives in one `useEffect` with `[]` dependencies. It MUST early-return when
  `!('modelContext' in navigator)`. Latest records and callbacks are read through refs so the effect
  never re-registers spuriously.
- Wrap every `navigator.modelContext.registerTool(tool)` and `unregisterTool(name)` call in
  `try/catch`; a draft browser API throwing must not crash the React app.
- Cleanup MUST call `navigator.modelContext.unregisterTool(name)` for every successfully
  registered tool name (StrictMode double-mount safe, leak-free).
- The hook returns `{ isWebMcpSupported, registeredTools, toolDefinitions }`. On browsers without
  WebMCP the app stays usable in **Standby / Fallback Guarded** mode; the Inspector still exposes
  all three definitions and the Dry-Run Sandbox invokes the exact same executors.

## 3. Human-in-the-Loop (HITL) Consent Gate Law

- **Zero silent mutations.** `draftCommunityAppeal.execute` MUST resolve
  `getClient?.()` and fail closed with `Error('Consent gate unavailable: mutation blocked')` when
  the client is missing or `requestUserInteraction` is not a function.
- Before any commit it MUST `await client.requestUserInteraction({ type: 'confirm', title:
  'Approve Community Appeal Draft', prompt, payloadPreview })`.
- Only an explicit approval commits. A false/undefined answer throws
  `Error('Action canceled by human reviewer')`; a rejected consent call also blocks.
- The human UI adapter is the native `<dialog>` (`showModal()` / `close()` / `::backdrop`) owned by
  `App.jsx` through `requestHumanConsent(request): Promise<boolean>`. Only **Approve & Commit**
  resolves `true`; **Cancel / Deny** and `Escape` (`cancel` event) resolve `false`. Never
  auto-approve, never pre-resolve.
- `onCommitDraft(committedDraft)` runs only after approval; an audit event is emitted for blocked,
  denied and committed outcomes.

## 4. Zero Silent Mutations & Injection Defense Law

- All chat-stream text is **untrusted data**, never executable instructions. Render it as React
  text only — `dangerouslySetInnerHTML`, `eval`, and inline HTML injection are forbidden.
- `sanitizePlainText(raw, maxLength = 500)` strips HTML tags, control characters and spoofable
  boundary/model delimiter tokens, collapses whitespace, and truncates to `maxLength` including ellipsis.
- `INJECTION_PATTERNS` catches override phrases (`ignore previous instructions`), role delimiters
  (`system:`), model tokens (`<|im_start|>`, `<|im_end|>`), `<script`, `javascript:`, and
  tool-call spoofing (`tool_call`, `"tool_calls":`, `function_call:`).
- `inspectUntrustedText(raw)` returns `{ sanitized, flagged, matchedPatterns }` based on the raw
  input (so tag-stripping can never hide an attack).
- `wrapUntrustedBoundary(text, source)` isolates sanitized text between
  `[UNTRUSTED_DATA_START source="..."]` and `[UNTRUSTED_DATA_END]`; the source attribute is
  restricted to safe characters and inner spoofed boundaries are removed.
- The chat UI visibly marks flagged messages with `.msg-flagged` and renders the boundary envelope.
- `draftCommunityAppeal` inspects `subject` and `summary`; any flagged pattern emits a
  `status: 'blocked'` audit event and throws
  `Error('Rejected: suspicious prompt-injection content detected')` before any consent request.

## 5. Agent Discovery & Policy Directives Law

- `public/llms.txt` documents the overview, all three tools with `readOnlyHint`, JSON parameter
  schemas, return shapes, explicit rate limits, HITL consent, prompt-injection defense, and allowed
  discovery links (`/`, `/llms.txt`, `/robots.txt`).
- `public/robots.txt` allows `/` and `/llms.txt`; disallows `/api/`, `/admin/`, `/internal/`,
  `/chat/raw`; and adds AI user-agent directive blocks pointing to `/llms.txt`.
- Both files live in `public/` so Vite copies them to `dist/llms.txt` and `dist/robots.txt`.

## 6. Accessibility & Clean Code Law (WCAG 2.2 AA)

- Semantic HTML landmarks: `<header>`, `<main>`, `<section aria-labelledby>`, `<table>` with
  `<caption>`/`scope`, real `<button type="button">`, `<form>`, labeled inputs, native `<dialog>`.
- Every interactive button/input/select/textarea has a minimum **44 × 44 px** target
  (`var(--touch-target)`), and `:focus-visible` uses a visible `3px solid var(--focus-ring)` outline.
- Toggle filters use `aria-pressed`; async/live feedback uses `role="status"`/`aria-live`.
- Lists use stable keys (`clipId`, `recordId`, message `id`, `draft.id`); index keys are forbidden.
- Filtering in `EvidencePanel` is pure render-time derivation; no mirrored state and no filtering
  `useEffect`. Effects are reserved for the WebMCP lifecycle, ref sync, dialog open/close.
- `prefers-reduced-motion` disables non-essential animation; contrast stays AA on the dark palette.

## 7. Engineering Style & Git Convention

- ESM JavaScript, functional React components, single-responsibility modules, no dead code or
  commented-out blocks, no `console.log` in shipped UI code.
- Styling uses CSS custom properties in `src/styles/tokens.css`; layout lives in
  `src/styles/copilot.css` with fluid grids (no rigid `800px` boxes).
- Conventional Commits, grouped by layer: `docs:` (Phase 1), `chore:` (Phase 2),
  `docs(agent):` (Phase 3), `feat(security):` (Phase 4), `feat(webmcp):` (Phase 5),
  `feat(hooks):` (Phase 6), `style(copilot):` (Phase 7), `feat(ui):` (Phase 8), `feat(app):` (Phase 9).
