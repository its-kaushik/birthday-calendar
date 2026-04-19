# Business Requirements Document (BRD)
## Employee Birthday Calendar Web Application

---

### Document Control

| Field | Value |
|---|---|
| Document Title | Employee Birthday Calendar — Business Requirements Document |
| Version | 1.0 (Final draft — ready for sign-off) |
| Date | 2026-04-19 |
| Author | Product / Engineering |
| Status | All open items resolved |

---

## 1. Executive Summary

The Employee Birthday Calendar is an internal web application that displays employee birthdays in a familiar monthly calendar layout. After signing in with a shared password, users can click any date to view the employees whose birthday falls on that day, switch to a **Today** tab for the current day's birthdays, and switch to an **Upcoming** tab to see birthdays in the next 7 days. The data source is the HR-maintained Excel file, uploaded through an in-app upload page.

The goal is to make it effortless for employees and managers to celebrate colleagues' birthdays, improving workplace culture without adding HR overhead.

---

## 2. Business Context & Objectives

### 2.1 Problem Statement
Birthday information today lives in an Excel file accessible only to HR. Team members and managers have no convenient way to see whose birthday is today, this week, or later this month. Birthdays are frequently missed, which hurts morale and team cohesion.

### 2.2 Business Objectives
- **O1** — Give every employee easy, self-service visibility into colleagues' birthdays.
- **O2** — Reduce manual HR effort around announcing birthdays.
- **O3** — Strengthen workplace culture by helping teams celebrate each other.
- **O4** — Reuse the HR-maintained Excel file as the source of truth — no duplicate data entry.

### 2.3 Success Metrics
- ≥ 90% of birthdays present in the Excel file render correctly in the app.
- Page load time under 2 seconds over standard broadband.
- Zero PII-leakage incidents.
- Qualitative success: HR confirms birthdays are being celebrated more consistently after launch.

> Note: no usage analytics will be implemented, so metrics are measured qualitatively and via spot-checks rather than tracked continuously.

---

## 3. Scope

### 3.1 In Scope
- A web-based calendar UI (monthly grid) showing an indicator on every date with at least one birthday.
- Click-on-date interaction opening a panel/modal listing every employee whose birthday falls on that date.
- A **Today** tab listing employees whose birthday is the current date.
- An **Upcoming** tab listing employees whose birthday falls in the **next 7 days**, excluding today.
- **Simple shared-password authentication** — every user must enter a password stored server-side in an environment variable before using the app.
- An **upload page** that accepts the Excel file (`.xlsx`) with four columns in fixed order and no header row:
  1. Employee ID
  2. Name
  3. Email
  4. Birthday (MM/DD/YYYY)
- Upload supports two modes: **Replace** (full overwrite) and **Merge** (add new + update existing by Employee ID).
- An **employee management page** to remove entries from the current dataset.
- Display of employee Name on all views; email visible on the date-detail panel. **Birth year and age are never shown.**
- Responsive layout for desktop and mobile browsers.

### 3.2 Out of Scope (for v1)
- Per-user accounts, SSO, or role-based permissions — access is controlled by a single shared password.
- Editing individual records via the UI (changes are made in the Excel file and re-uploaded).
- Sending emails, Slack messages, or push notifications.
- Employee opt-out.
- Search by name or filter by team/department.
- Profile photos, org-chart views, or social features.
- Work anniversaries, holidays, or non-birthday events.
- Multi-timezone handling — the app operates in **Asia/Kolkata** only.
- Usage analytics.
- Multi-language / i18n.

---

## 4. Stakeholders

| Stakeholder | Role / Interest |
|---|---|
| HR Team | Owner of the Excel data source; uploads data; removes former employees |
| All Employees | End users (authenticated via shared password) |
| People Managers | Frequent users — planning team celebrations |
| IT / Security | Access control and data privacy review |
| Engineering | Build and maintain the application |

---

## 5. Functional Requirements

### 5.1 Authentication (FR-AUTH)
- **FR-AUTH-1** — All pages require authentication. Unauthenticated visitors are redirected to a password-entry screen.
- **FR-AUTH-2** — Authentication is a **single shared password** stored server-side in an environment variable (e.g., `APP_PASSWORD`). The password is never sent to the client.
- **FR-AUTH-3** — On correct entry, a signed, HTTP-only, secure session cookie is issued. Session duration: 30 days (sliding), with a sign-out action available.
- **FR-AUTH-4** — The app shall implement basic brute-force protection: a short rate-limit on failed attempts per client (e.g., 5 attempts per 15 min).
- **FR-AUTH-5** — There are no roles. Every authenticated user has full access, including uploading Excel files and removing employees. (This is acceptable because HR controls distribution of the password.)

### 5.2 Data Ingestion via Upload (FR-DI)
- **FR-DI-1** — Data refresh happens on upload only. There is no scheduled refresh.
- **FR-DI-2** — The file has exactly four columns in the order: Employee ID, Name, Email, Birthday. **No header row** — the first record is on row 1.
- **FR-DI-3** — The Birthday column is parsed strictly as `MM/DD/YYYY`.
- **FR-DI-4** — Before applying the upload, the system shall validate structure (column count, date format, no empty required fields) and show a preview with:
  - Number of rows that will be accepted.
  - Number of rows rejected, with row number and reason.
- **FR-DI-5** — The user shall explicitly confirm the upload before the dataset is updated.
- **FR-DI-6** — Employee ID is the unique key. If the same Employee ID appears more than once in a single upload, the last occurrence wins.
- **FR-DI-7** — **Multi-sheet handling.** At upload time the user picks one of two modes:
  - **Replace** — the uploaded file fully replaces the current dataset. (Useful when a single master sheet is the source of truth.)
  - **Merge** — rows in the upload are added to the current dataset; existing rows with the same Employee ID are updated. (Useful for combining multiple location/department sheets over time.)
- **FR-DI-8** — Every upload is logged with timestamp, filename, row counts, and the list of rejected rows. The last-upload timestamp is displayed in the UI.

### 5.3 Employee Management (FR-EM)
- **FR-EM-1** — An employee management page lists every employee currently in the dataset with a **Remove** action.
- **FR-EM-2** — Removed employees disappear immediately from Calendar, Today, and Upcoming views.
- **FR-EM-3** — **Removal is a hard delete from the current dataset.** If a subsequent upload (in Replace or Merge mode) contains the same Employee ID, that employee **will reappear** — this is the expected behaviour.
- **FR-EM-4** — The page supports basic search by name or Employee ID.

### 5.4 Calendar View (FR-CV)
- **FR-CV-1** — Default view is a monthly calendar grid for the current month.
- **FR-CV-2** — Dates with at least one birthday show a visual indicator (dot, badge, or count).
- **FR-CV-3** — Users can navigate previous/next month and jump back to the current month.
- **FR-CV-4** — Clicking a date opens a panel/modal listing every employee whose birthday falls on that month-day, showing Name and email.
- **FR-CV-5** — Birthdays are treated as recurring — display is based on month and day only. Birth year is **never shown**.
- **FR-CV-6** — **Leap-year rule.** For employees born on Feb 29, the app displays their birthday on **March 1** in non-leap years. In leap years, the birthday appears on Feb 29.

### 5.5 Today Tab (FR-TD)
- **FR-TD-1** — Lists every employee whose birthday is the current date in **Asia/Kolkata**.
- **FR-TD-2** — If no employee has a birthday today, shows a friendly empty state.
- **FR-TD-3** — Each entry shows Name and email.

### 5.6 Upcoming Tab (FR-UP)
- **FR-UP-1** — Lists employees whose birthday falls within the **next 7 days, excluding today**.
- **FR-UP-2** — Sorted chronologically by the next occurrence of the birthday, correctly handling year rollover.
- **FR-UP-3** — Each entry shows Name, date (e.g., "Apr 26"), and "in N days."
- **FR-UP-4** — Feb 29 entries follow the same leap-year rule as FR-CV-6.

### 5.7 General UI (FR-UI)
- **FR-UI-1** — Persistent top-level navigation: **Calendar**, **Today**, **Upcoming**, plus an **Admin** entry (Upload + Employee Management) available to every signed-in user.
- **FR-UI-2** — Responsive down to 360 px width.
- **FR-UI-3** — WCAG 2.1 AA target.
- **FR-UI-4** — No brand guidelines apply — a clean, neutral default visual style is acceptable.

---

## 6. Non-Functional Requirements

| ID | Category | Requirement |
|---|---|---|
| NFR-1 | Performance | Initial page load < 2 s; date-click interaction < 200 ms |
| NFR-2 | Availability | 99% |
| NFR-3 | Security | HTTPS end-to-end; shared password stored server-side only; HTTP-only secure session cookies; rate-limited login |
| NFR-4 | Privacy | Birthdays and emails never exposed to unauthenticated users; birth year / age never rendered |
| NFR-5 | Browser Support | Latest two versions of Chrome, Edge, Firefox, Safari |
| NFR-6 | Accessibility | WCAG 2.1 AA |
| NFR-7 | Observability | Log uploads, ingest errors, and auth failures |
| NFR-8 | Data Freshness | Refreshed on upload only; UI shows last-updated timestamp |
| NFR-9 | Scale | ~110 employees today, scaling to 1,000+ with headroom |
| NFR-10 | Hosting | **Vercel**. Backend-less architecture — use Vercel's serverless-compatible managed storage (e.g., **Vercel Blob** or **Vercel KV**). No self-hosted database |
| NFR-11 | Timezone | The app operates in **Asia/Kolkata** |

---

## 7. Data Model

### 7.1 Source File (HR-uploaded Excel)
- Format: `.xlsx`
- Header: **none** (data begins row 1)
- Columns (fixed order):

| # | Field | Type | Example |
|---|---|---|---|
| 1 | Employee ID | String | `E10234` |
| 2 | Name | String | `Priya Sharma` |
| 3 | Email | String | `priya.sharma@company.com` |
| 4 | Birthday | Date (MM/DD/YYYY) | `07/23/1992` |

### 7.2 Internal Representation
Each record stored as:
`{ employeeId, name, email, birthMonth, birthDay, birthYear, lastUpdatedAt }`

- Display logic keys off `(birthMonth, birthDay)` — year-agnostic.
- `birthYear` is stored but never rendered.
- There is no `isRemoved` flag — removal hard-deletes the record from the dataset.

### 7.3 Storage Layout on Vercel
- **Primary dataset** — a single JSON document in Vercel Blob (or a collection in Vercel KV) representing the current list of employees. Read on every request by serverless functions; written on upload and on removal.
- **Original uploads** — each uploaded `.xlsx` archived in Vercel Blob for audit, keyed by upload timestamp.
- **Upload history** — a small append-only log file (JSON in Vercel Blob or a list in Vercel KV) capturing each upload event: timestamp, filename, row counts, and rejection details.
- **Secrets** — `APP_PASSWORD` and a session signing key stored as Vercel environment variables.

---

## 8. User Stories (v1)

- **US-1** — As a user, I sign in with the shared password and immediately see today's birthdays.
- **US-2** — As a manager, I check the Upcoming tab to see the next 7 days of birthdays and plan celebrations.
- **US-3** — As a user, I click any date to see whose birthday falls then and mark my calendar.
- **US-4** — As HR, I upload an updated Excel file and the app reflects the changes — with a preview before I confirm.
- **US-5** — As HR, I combine data from multiple sheets using the Merge mode so all locations are visible in one calendar.
- **US-6** — As HR, I remove former employees so their birthdays no longer appear — knowing they will return if they're in a future upload.
- **US-7** — As a user on mobile, the app renders cleanly on my phone.

---

## 9. Assumptions

- HR is responsible for data correctness in the Excel file.
- The organisation operates in Asia/Kolkata; all "today" logic uses that timezone.
- Vercel Blob (or Vercel KV) is acceptable as the persistence layer.
- The Excel format (4 columns, MM/DD/YYYY, no header) is stable.
- A single shared password is acceptable access control given the low-sensitivity, internal nature of the data and HR's control over distribution.

---

## 10. Constraints

- Hosting is on Vercel with a backend-less architecture.
- The app must not display birth year or age.
- Authentication is a single shared password (no per-user accounts, no SSO).
- The app operates exclusively in Asia/Kolkata timezone.

---

## 11. Risks

| ID | Risk | Mitigation |
|---|---|---|
| R-1 | Excel structure changes (new column, header added) | Validate structure on upload; show preview; reject on mismatch |
| R-2 | PII exposure via public URL | Shared-password gate on every page; HTTPS only; robots-noindex |
| R-3 | Ambiguous date format (DD/MM vs MM/DD) causing wrong birthdays | Parse strictly as MM/DD/YYYY; reject and log ambiguous rows |
| R-4 | Accidental full overwrite when user intended to merge (or vice-versa) | Explicit Replace vs Merge choice with confirmation preview |
| R-5 | Shared password leaks | Easy rotation via Vercel env var; login rate-limited; sessions can be invalidated by rotating the signing key |
| R-6 | Former employee reappears after upload | Documented, expected behaviour — HR is aware that Remove affects only the current dataset |

---

## 12. Resolved Decisions (Summary)

| # | Decision |
|---|---|
| 1 | Authentication = single shared password in server env var, no per-user accounts |
| 2 | No roles — every authenticated user has full access, including upload and remove |
| 3 | Excel upload supports Replace and Merge modes |
| 4 | Removed employees reappear if included in a subsequent upload (hard delete from current dataset) |
| 5 | Timezone = Asia/Kolkata |
| 6 | Storage = Vercel-native managed storage (Vercel Blob and/or Vercel KV); no self-hosted backend |
| 7 | No usage analytics |
| 8 | Upcoming window = next 7 days, excluding today |
| 9 | Birth year / age never displayed |
| 10 | Feb 29 birthdays display on March 1 in non-leap years |
| 11 | Single organisation timezone (no multi-TZ) |
| 12 | No notifications, no opt-out, no team/department filter |

---

## 13. Next Steps

1. BRD sign-off.
2. Technical design document — concrete choice between Vercel Blob vs Vercel KV, framework (Next.js on Vercel), and auth library.
3. UI wireframes for Calendar, Today, Upcoming, Upload, and Employee Management.
4. Implementation.

---

*End of document.*
