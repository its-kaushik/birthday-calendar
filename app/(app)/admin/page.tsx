import Link from "next/link";
import { getMostRecentUpload } from "@/lib/upload-log";

export default async function AdminPage() {
  const recent = await getMostRecentUpload();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Admin</h1>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/admin/upload"
          className="rounded-md border border-zinc-200 bg-white p-4 transition-colors hover:border-zinc-400"
        >
          <div className="font-medium text-zinc-900">Upload Excel</div>
          <div className="mt-1 text-sm text-zinc-600">
            Parse a new .xlsx file, preview rows, then confirm to replace or
            merge.
          </div>
        </Link>

        <Link
          href="/admin/employees"
          className="rounded-md border border-zinc-200 bg-white p-4 transition-colors hover:border-zinc-400"
        >
          <div className="font-medium text-zinc-900">Manage employees</div>
          <div className="mt-1 text-sm text-zinc-600">
            View the current list and remove entries. Removed employees
            reappear if included in a later upload.
          </div>
        </Link>
      </div>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Most recent upload</h2>
        {recent ? (
          <div className="rounded-md border border-zinc-200 bg-white p-4 text-sm">
            <div>
              <span className="text-zinc-500">Filename: </span>
              <span className="font-medium">{recent.filename}</span>
            </div>
            <div>
              <span className="text-zinc-500">When: </span>
              {new Date(recent.uploadedAt).toLocaleString()}
            </div>
            <div>
              <span className="text-zinc-500">Mode: </span>
              {recent.mode}
            </div>
            <div>
              <span className="text-zinc-500">Accepted: </span>
              {recent.rowsAccepted}
              {" · "}
              <span className="text-zinc-500">Rejected: </span>
              {recent.rowsRejected}
            </div>
          </div>
        ) : (
          <p className="text-sm text-zinc-600">No uploads yet.</p>
        )}
      </section>
    </div>
  );
}
