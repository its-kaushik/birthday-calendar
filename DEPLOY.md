# Deploy — Birthday Calendar

This app is built for Vercel. Everything below assumes the repo is connected to a Vercel project.

---

## 1. Required environment variables

Set these in **Vercel Project → Settings → Environment Variables** for **Production**, **Preview**, and **Development** scopes (at least Production + Preview).

| Name | Purpose | Required |
|---|---|---|
| `APP_PASSWORD` | The shared password every user enters to access the app. Rotate by updating this value and redeploying. | ✅ |
| `SESSION_PASSWORD` | 32+ character secret used by `iron-session` to seal the session cookie. Rotating this invalidates every live session. | ✅ |
| `APP_TIMEZONE` | Timezone the app uses for "today" logic. Default: `Asia/Kolkata`. | Optional |
| `BLOB_READ_WRITE_TOKEN` | Injected automatically by the Vercel Blob integration — do not set manually unless you're running local dev against a real Blob store. | Auto |
| `KV_REST_API_URL` + `KV_REST_API_TOKEN` | Injected automatically by the Vercel Marketplace / Upstash Redis integration. Used for login rate limiting. | Auto |

Generate `SESSION_PASSWORD` locally with:

```bash
openssl rand -base64 48
```

---

## 2. Integrations to enable on Vercel

| Integration | Why | Without it |
|---|---|---|
| **Vercel Blob** | Stores `employees.json` (current dataset) + archived `.xlsx` uploads + upload history. | The app falls back to a **local filesystem** at `./.data/` — fine for `npm run dev`, **not suitable for production** (Vercel serverless file system is ephemeral). |
| **Upstash Redis** (or Vercel KV integration) | Backs the login rate limiter. | The app falls back to an **in-process `Map`** — rate-limit counters reset on every cold start and aren't shared across serverless regions. Acceptable as a soft safety net, but not a real limiter. |

Both integrations have a free tier that's plenty for this app's scale (≤ 1,000 employees, one upload per week).

---

## 3. Deploy steps

1. Push the repo to GitHub (or GitLab / Bitbucket) if it isn't there already.
2. In Vercel, **Add New → Project**, import the repo. Framework is detected as Next.js.
3. Before the first deploy, add:
   - `APP_PASSWORD`
   - `SESSION_PASSWORD`
   - `APP_TIMEZONE` (if not `Asia/Kolkata`)
4. Open the **Storage** tab for the project and:
   - Create a **Blob** store → attach to this project.
   - Create an **Upstash Redis** (or KV) store → attach to this project.
5. Deploy. The first build takes ~90 seconds.
6. Visit the deployment URL. You should land on `/login`.

---

## 4. Post-deploy verification (manual)

1. `/login` shows the password form.
2. Wrong password → "Incorrect password." Try 5 wrong passwords in a row; 6th should show "Too many attempts…".
3. Correct password → lands on `/` (calendar).
4. Calendar shows the empty-state banner (no uploads yet).
5. Admin → Upload → pick any `.xlsx` with 4 columns → Preview → Confirm.
6. Calendar now shows birthdays; `/today` and `/upcoming` reflect the new dataset.
7. Footer shows "Last updated: &lt;just-now&gt;".
8. Admin → Manage employees → Remove one → that person no longer shows anywhere.
9. Sign out → back to `/login`.

---

## 5. Rotating credentials

- **Rotate the shared password**: change `APP_PASSWORD` in Vercel and redeploy. Existing sessions remain valid until they expire (30 days) unless you also rotate `SESSION_PASSWORD`.
- **Force every user to sign back in**: rotate `SESSION_PASSWORD`. All live cookies fail to decrypt on the next request.
- **Revoke a specific user**: not supported — there are no per-user identities. Rotate `SESSION_PASSWORD` and re-share the password only with people who should still have access.

---

## 6. Operational notes

- **Uploads are capped at 4 MB** — safe under Vercel's function body limit. Expected file size for 1,000 employees is well under 100 KB.
- **The upload log** (`uploads/log.json`) is capped at the 100 most recent uploads. Older archived `.xlsx` files remain in Blob until manually cleaned.
- **Data privacy** — `robots: noindex, nofollow` is set on every page. Vercel Blob URLs use a random store-UUID subdomain; internally-circulated only. If this isn't strong enough for your threat model, swap `lib/storage.ts` to use Vercel KV / Upstash Redis for `employees.json` (it's already set up for the rate limiter).

---

## 7. Local dev

```bash
cp .env.example .env.local
# edit APP_PASSWORD + SESSION_PASSWORD
npm install
npm run dev
```

First page load auto-seeds the store with the sample fixture so the calendar isn't empty.

Run the smoke test:

```bash
npm run test:e2e
```

The smoke test will start a dev server if one isn't already running.
