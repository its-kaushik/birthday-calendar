# Technical Design Document
## Employee Birthday Calendar Web Application

---

### Document Control

| Field | Value |
|---|---|
| Document Title | Employee Birthday Calendar — Technical Design |
| Version | 1.0 |
| Date | 2026-04-19 |
| Related | `BRD.md` |
| Status | Draft — ready for engineering review |

---

## 1. Purpose

Translate the BRD into concrete technical choices: stack, data flow, auth flow, key modules, and deployment. Short enough to read end-to-end before building.

---

## 2. Stack Summary

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 16 (App Router)** | First-class Vercel integration; serverless route handlers and server components suit a backend-less architecture. Next 16 has breaking changes vs earlier versions — consult `node_modules/next/dist/docs/` before writing non-trivial code |
| Language | **TypeScript (strict)** | Safer refactors, better intellisense, zero cost on Vercel builds |
| Styling | **Tailwind CSS** + **shadcn/ui** | Neutral visual style per BRD §FR-UI-4; shadcn gives accessible primitives without lock-in |
| Calendar | Hand-rolled grid (7×N) | The use case is read-only and simple; a library is overkill |
| Date utils | **date-fns** + **date-fns-tz** | Tree-shakeable; `date-fns-tz` handles `Asia/Kolkata` correctly |
| XLSX parsing | **exceljs** | Actively maintained and audit-clean on npm. SheetJS (`xlsx`) was considered but its npm-registry build has unfixed high-severity advisories (prototype pollution, ReDoS) — the maintainers now publish only via their own CDN |
| Auth / sessions | **`iron-session`** | Stateless, signed, HTTP-only cookies — no session store needed |
| Rate limiting | **`@upstash/ratelimit`** + Vercel KV in prod; in-memory fallback in dev | Sliding-window limiter on Vercel; local fallback is a fixed-window in-process Map so `npm run dev` works without KV tokens |
| Data store (dataset) | **Vercel Blob** — single JSON document | Zero infra; reads/writes from serverless functions; cheap at our scale (≤1,000 records) |
| Data store (archive) | **Vercel Blob** — one `.xlsx` per upload, timestamped key | Audit trail, debug aid |
| Observability | `console.*` → Vercel logs | Sufficient for v1 |

All of the above are free-tier-friendly on Vercel.

---

## 3. High-Level Architecture

```
 Browser
   │
   │  HTTPS
   ▼
 Vercel Edge / Node runtime  ──  Next.js App Router
   │                              │
   │  Server Components           │  Route Handlers (/api/*)
   │  (read-only views)           │  • POST /api/login
   │                              │  • POST /api/logout
   │                              │  • POST /api/upload
   │                              │  • POST /api/employees/remove
   │                              │
   ▼                              ▼
 Session cookie (iron-session)   Vercel Blob
                                  • employees.json   (current dataset)
                                  • uploads/<ts>.xlsx (archive)
                                  • uploads/log.json  (history)
                                 Vercel KV (rate-limit counters)
```

No always-on backend. Every request is a serverless function invocation.

---

## 4. Data Flow

### 4.1 Read path (Calendar / Today / Upcoming)
1. Request hits a Next.js Server Component (e.g., `/`).
2. Middleware checks the `iron-session` cookie; if missing → redirect to `/login`.
3. Server Component calls `getEmployees()`, which reads `employees.json` from Vercel Blob (cached per request; revalidated on writes).
4. Data is filtered in memory by `(birthMonth, birthDay)` keyed against the current `Asia/Kolkata` date.
5. HTML is rendered and streamed to the browser.

### 4.2 Upload path
1. User visits `/admin/upload`, uploads `.xlsx`.
2. `POST /api/upload` handler:
   - Receives multipart form data (Excel + `mode: "replace" | "merge"`).
   - Parses via SheetJS: `XLSX.read(buffer)` → `sheet_to_json({ header: 1 })` (no header row).
   - Validates each row: 4 cells present, date strictly `MM/DD/YYYY`.
   - Returns a **preview** response: `{ accepted: [...], rejected: [{ row, reason }, ...] }`.
3. User clicks **Confirm**.
4. `POST /api/upload/confirm` applies the change:
   - Reads current `employees.json`.
   - Replace mode → overwrite array with accepted rows.
   - Merge mode → upsert by `employeeId`.
   - Writes new `employees.json` to Blob.
   - Archives raw file at `uploads/<timestamp>.xlsx`.
   - Appends an entry to `uploads/log.json`.

### 4.3 Removal path
1. User visits `/admin/employees`.
2. Server Component renders the current dataset with a **Remove** button per row.
3. **Remove** posts `employeeId` to `POST /api/employees/remove` — handler reads `employees.json`, filters out the matching ID, writes back.

### 4.4 Auth path
1. `POST /api/login` receives `{ password }`.
2. Rate-limited by IP (5 attempts / 15 min) via `@upstash/ratelimit` backed by Vercel KV.
3. Constant-time compares against `process.env.APP_PASSWORD`.
4. On match: `iron-session` seals `{ authenticated: true, loggedInAt }` into an encrypted cookie (30-day sliding expiry, `HttpOnly`, `Secure`, `SameSite=Lax`).
5. `POST /api/logout` clears the cookie.

---

## 5. Directory Layout

```
birthday-calendar/
├── app/
│   ├── layout.tsx              # Shell + top nav
│   ├── page.tsx                # Calendar (default view)
│   ├── today/page.tsx
│   ├── upcoming/page.tsx
│   ├── login/page.tsx
│   ├── admin/
│   │   ├── upload/page.tsx
│   │   └── employees/page.tsx
│   └── api/
│       ├── login/route.ts
│       ├── logout/route.ts
│       ├── upload/route.ts          # preview
│       ├── upload/confirm/route.ts  # apply
│       └── employees/remove/route.ts
├── lib/
│   ├── auth.ts                 # iron-session config + helpers
│   ├── session.ts              # getSession()
│   ├── storage.ts              # Vercel Blob read/write
│   ├── excel.ts                # parse + validate
│   ├── employees.ts            # getEmployees, upsertMany, removeById
│   ├── dates.ts                # today-in-kolkata, next-7-days, feb29 handling
│   └── ratelimit.ts
├── components/
│   ├── Calendar.tsx
│   ├── DateDetailModal.tsx
│   ├── EmployeeList.tsx
│   └── UploadPreview.tsx
├── middleware.ts               # auth gate
├── public/
├── .env.example
└── package.json
```

---

## 6. Key Modules

### 6.1 `lib/dates.ts`
- `todayInKolkata(): { month, day }` — uses `date-fns-tz` `utcToZonedTime(..., 'Asia/Kolkata')`.
- `isBirthdayOn(emp, month, day)` — includes the Feb 29 → Mar 1 rule when `!isLeapYear(currentYear)`.
- `nextOccurrence(emp, from)` — computes the next `(month, day)` occurrence from a given date, wrapping across Dec→Jan correctly.
- `upcomingWindow(from)` — returns the 7 `(month, day)` pairs representing tomorrow through day+7.

### 6.2 `lib/excel.ts`
```ts
type ParsedRow =
  | { ok: true; employeeId: string; name: string; email: string;
      birthMonth: number; birthDay: number; birthYear: number }
  | { ok: false; row: number; reason: string };

function parseWorkbook(buffer: Buffer): ParsedRow[]
```
- Reads with `XLSX.read(buffer, { type: 'buffer' })`.
- Iterates sheet 1; for each row validates column count and `MM/DD/YYYY` with a strict regex + `Date` sanity check (rejects `02/30/2000` etc.).

### 6.3 `lib/storage.ts`
- `readJson<T>(key)` and `writeJson(key, value)` wrapping `@vercel/blob`.
- `archiveUpload(buffer, filename)` → returns stored URL.

### 6.4 `lib/auth.ts`
- `sessionOptions` for iron-session (cookie name, TTL 30 d, password from env).
- `requireAuth()` helper used in Server Components and route handlers; throws redirect to `/login` when missing.

---

## 7. Environment Variables

| Name | Purpose |
|---|---|
| `APP_PASSWORD` | The shared password |
| `SESSION_PASSWORD` | 32+ char secret used by iron-session to seal cookies |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob access (auto-injected by Vercel integration) |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Vercel KV for rate-limiting (auto-injected) |
| `APP_TIMEZONE` | Defaults to `Asia/Kolkata` |

All set via Vercel Project → Settings → Environment Variables. A `.env.example` is committed; `.env.local` is git-ignored.

---

## 8. Security Notes

- `APP_PASSWORD` and `SESSION_PASSWORD` never sent to the client.
- Cookies: `HttpOnly`, `Secure`, `SameSite=Lax`.
- Uploads limited in size (e.g., 5 MB) in the route handler to avoid large-payload abuse.
- Response headers include `X-Robots-Tag: noindex, nofollow` on every page.
- CSRF: since login and admin actions are same-origin POSTs, `SameSite=Lax` suffices for v1; a CSRF token can be added later if needed.
- Rotating the password: bump `APP_PASSWORD`; bumping `SESSION_PASSWORD` invalidates all live sessions in one shot.

---

## 9. Performance & Scale

- Dataset ≤ 1,000 records → `employees.json` is well under 200 KB.
- Per-request Blob read is sub-100 ms from a Vercel function; easily cacheable in-memory across warm invocations using `unstable_cache` keyed on a `datasetVersion` stamp updated on writes.
- Calendar view does linear filtering — trivially fast at this scale.

---

## 10. Deployment

1. Connect the GitHub repo to Vercel.
2. Enable Vercel Blob and Vercel KV integrations (auto-injects tokens).
3. Set `APP_PASSWORD`, `SESSION_PASSWORD`, `APP_TIMEZONE` in Vercel.
4. Default `main` branch deploys to production; PR branches get preview URLs (which must also honour the password gate — nothing unauthenticated).

---

## 11. Testing Strategy

- **Unit** — `lib/excel.ts` (valid + rejected rows, Feb 29, trailing whitespace), `lib/dates.ts` (Asia/Kolkata boundaries around midnight, year-rollover for Upcoming, leap-year rules).
- **Integration** — API route handlers using Next's `next/experimental/testing` or `supertest`-style calls to the handler functions.
- **Smoke** — a Playwright script covering: login → calendar renders → click date → today/upcoming tabs → upload a fixture XLSX → see preview → confirm → see new records.

---

## 12. Build Order (Implementation Sequence)

1. Scaffold Next.js + Tailwind + TypeScript.
2. Auth gate (`/login`, middleware, iron-session) — nothing else works without this.
3. Calendar + date-detail modal, reading from a hard-coded fixture first.
4. Today + Upcoming tabs, shared date utilities.
5. Storage layer (Vercel Blob read/write) — swap the fixture out.
6. Upload page — parsing, validation, preview, confirm.
7. Employee management page — list + remove.
8. Rate-limited login with Vercel KV.
9. Polish: empty states, mobile layout, accessibility pass, last-updated indicator.
10. Playwright smoke test + deploy.

---

## 13. Open Technical Choices (Minor)

These can be settled during implementation without affecting the BRD:

1. **shadcn/ui vs plain Tailwind** — both fine; shadcn speeds up accessible modals/buttons. Default: use shadcn.
2. **Calendar: Sunday-start vs Monday-start** — default: Monday-start (common in India).
3. **Name display** — showing full name on the calendar cell can crowd it; default: show a count badge on the cell, full names in the detail panel.
4. **Dark mode** — not required by BRD; skip for v1.

---

*End of document.*
