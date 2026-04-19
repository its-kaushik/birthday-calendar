import Link from "next/link";
import { getMostRecentUpload } from "@/lib/upload-log";

export default async function AdminPage() {
  const recent = await getMostRecentUpload();

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-rose-600">
          Admin
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">
          Manage the dataset
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Upload new birthdays or remove entries from the calendar.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <AdminCard
          href="/admin/upload"
          title="Upload Excel"
          description="Parse a new .xlsx, preview the rows, then confirm to replace or merge."
          icon={
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          }
        />
        <AdminCard
          href="/admin/employees"
          title="Manage employees"
          description="View the current list and remove entries. Removed employees reappear if included in a later upload."
          icon={
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          }
        />
      </div>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-semibold tracking-tight text-stone-900">
          Most recent upload
        </h2>
        {recent ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="truncate text-base font-semibold text-stone-900">
                  {recent.filename}
                </div>
                <div className="mt-0.5 text-xs text-stone-500">
                  {new Date(recent.uploadedAt).toLocaleString(undefined, {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </div>
              </div>
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
                  recent.mode === "replace"
                    ? "bg-amber-50 text-amber-800 ring-amber-200"
                    : "bg-emerald-50 text-emerald-800 ring-emerald-200"
                }`}
              >
                {recent.mode}
              </span>
            </div>
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              <Stat
                label="Accepted"
                value={recent.rowsAccepted}
                tone="positive"
              />
              <Stat
                label="Rejected"
                value={recent.rowsRejected}
                tone={recent.rowsRejected > 0 ? "negative" : "neutral"}
              />
            </div>
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-stone-200 bg-white/60 px-5 py-6 text-sm text-stone-500">
            No uploads yet.
          </p>
        )}
      </section>
    </div>
  );
}

function AdminCard({
  href,
  title,
  description,
  icon,
}: {
  href: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-rose-200 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2"
    >
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-rose-100 to-amber-100 text-rose-700 group-hover:from-rose-200 group-hover:to-amber-200">
        {icon}
      </span>
      <div>
        <div className="font-semibold text-stone-900">{title}</div>
        <div className="mt-1 text-sm text-stone-600">{description}</div>
      </div>
      <div className="inline-flex items-center gap-1 text-sm font-medium text-rose-700 group-hover:text-rose-800">
        Open
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
        >
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="12 5 19 12 12 19" />
        </svg>
      </div>
    </Link>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "positive" | "negative" | "neutral";
}) {
  const styles =
    tone === "positive"
      ? "bg-emerald-50 text-emerald-800 ring-emerald-200"
      : tone === "negative"
        ? "bg-rose-50 text-rose-800 ring-rose-200"
        : "bg-stone-50 text-stone-700 ring-stone-200";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${styles}`}
    >
      <span className="text-stone-500">{label}</span>
      <span className="font-semibold">{value}</span>
    </span>
  );
}
