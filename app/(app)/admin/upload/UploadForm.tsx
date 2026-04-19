"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type Mode = "replace" | "merge";

interface AcceptedSample {
  employeeId: string;
  name: string;
  email: string;
  birthMonth: number;
  birthDay: number;
  birthYear: number;
}

interface Preview {
  accepted: number;
  rejected: number;
  rejectedDetails: Array<{ row: number; reason: string }>;
  acceptedSample: AcceptedSample[];
}

export function UploadForm() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<Mode>("replace");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  function reset(message?: string) {
    setFile(null);
    setPreview(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (message) setSuccessMessage(message);
  }

  async function onPreview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || submitting) return;
    setSubmitting(true);
    setError(null);
    setSuccessMessage(null);
    setPreview(null);

    try {
      const fd = new FormData();
      fd.set("file", file);
      fd.set("mode", mode);
      fd.set("dryRun", "1");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body?.error ?? `Upload failed (HTTP ${res.status})`);
        return;
      }
      const body: Preview = await res.json();
      setPreview(body);
    } catch {
      setError("Network error while previewing the file.");
    } finally {
      setSubmitting(false);
    }
  }

  async function onConfirm() {
    if (!file || !preview || confirming) return;
    setConfirming(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.set("file", file);
      fd.set("mode", mode);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body?.error ?? `Confirm failed (HTTP ${res.status})`);
        return;
      }
      const body = await res.json();
      reset(
        `Applied. ${body.accepted} row${body.accepted === 1 ? "" : "s"} accepted, ${body.rejected} rejected.`,
      );
      router.refresh();
    } catch {
      setError("Network error while confirming the upload.");
    } finally {
      setConfirming(false);
    }
  }

  function onCancel() {
    setPreview(null);
  }

  const hasFile = file != null;
  const hasPreview = preview != null;

  return (
    <div className="space-y-6">
      <form
        onSubmit={onPreview}
        className="space-y-4 rounded-md border border-zinc-200 bg-white p-4"
      >
        <div className="space-y-1.5">
          <label
            htmlFor="file"
            className="block text-sm font-medium text-zinc-800"
          >
            Excel file (.xlsx)
          </label>
          <input
            ref={fileInputRef}
            id="file"
            name="file"
            type="file"
            accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            required
            disabled={submitting || confirming}
            onChange={(e) => {
              setFile(e.target.files?.[0] ?? null);
              setPreview(null);
              setError(null);
              setSuccessMessage(null);
            }}
            className="block w-full text-sm text-zinc-700 file:mr-3 file:rounded-md file:border-0 file:bg-zinc-900 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white hover:file:bg-zinc-800"
          />
        </div>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-zinc-800">Mode</legend>
          <label className="flex items-start gap-2 text-sm">
            <input
              type="radio"
              name="mode"
              value="replace"
              checked={mode === "replace"}
              onChange={() => setMode("replace")}
              disabled={hasPreview || submitting || confirming}
              className="mt-0.5"
            />
            <span>
              <span className="font-medium">Replace</span>
              <span className="text-zinc-600">
                {" "}
                — discard all existing employees and use this file as the full
                list.
              </span>
            </span>
          </label>
          <label className="flex items-start gap-2 text-sm">
            <input
              type="radio"
              name="mode"
              value="merge"
              checked={mode === "merge"}
              onChange={() => setMode("merge")}
              disabled={hasPreview || submitting || confirming}
              className="mt-0.5"
            />
            <span>
              <span className="font-medium">Merge</span>
              <span className="text-zinc-600">
                {" "}
                — add new rows and update existing rows matched by Employee
                ID. Others are untouched.
              </span>
            </span>
          </label>
        </fieldset>

        <div className="flex items-center gap-2">
          <button
            type="submit"
            disabled={!hasFile || submitting || confirming || hasPreview}
            className="rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Previewing…" : "Preview"}
          </button>
          {hasPreview ? (
            <button
              type="button"
              onClick={onCancel}
              disabled={confirming}
              className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
            >
              Start over
            </button>
          ) : null}
        </div>
      </form>

      {error ? (
        <div
          role="alert"
          className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </div>
      ) : null}

      {successMessage ? (
        <div className="rounded-md border border-green-300 bg-green-50 p-3 text-sm text-green-800">
          {successMessage}
        </div>
      ) : null}

      {preview ? (
        <div className="space-y-4 rounded-md border border-zinc-200 bg-white p-4">
          <div>
            <h2 className="text-lg font-semibold">Preview</h2>
            <p className="text-sm text-zinc-600">
              {preview.accepted} row{preview.accepted === 1 ? "" : "s"}{" "}
              will be imported{" "}
              {mode === "replace"
                ? "(replacing the current list)"
                : "(merging with the current list)"}
              .{" "}
              {preview.rejected > 0
                ? `${preview.rejected} row${preview.rejected === 1 ? "" : "s"} will be skipped.`
                : "No rows will be skipped."}
            </p>
          </div>

          {preview.rejected > 0 ? (
            <details className="rounded-md border border-red-200 bg-red-50 p-3 text-sm">
              <summary className="cursor-pointer font-medium text-red-800">
                Skipped rows ({preview.rejected})
              </summary>
              <ul className="mt-2 space-y-1 text-red-800">
                {preview.rejectedDetails.map((r) => (
                  <li key={r.row}>
                    Row {r.row}: {r.reason}
                  </li>
                ))}
              </ul>
            </details>
          ) : null}

          {preview.acceptedSample.length > 0 ? (
            <div>
              <div className="mb-2 text-sm font-medium text-zinc-800">
                First {preview.acceptedSample.length} accepted row
                {preview.acceptedSample.length === 1 ? "" : "s"}
              </div>
              <div className="overflow-hidden rounded-md border border-zinc-200">
                <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-sm">
                  <thead className="bg-zinc-50 text-left text-xs uppercase tracking-wide text-zinc-500">
                    <tr>
                      <th className="px-3 py-2 font-medium">ID</th>
                      <th className="px-3 py-2 font-medium">Name</th>
                      <th className="px-3 py-2 font-medium">Email</th>
                      <th className="px-3 py-2 font-medium">Birthday</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200">
                    {preview.acceptedSample.map((e) => (
                      <tr key={e.employeeId}>
                        <td className="px-3 py-2 font-mono text-xs">
                          {e.employeeId}
                        </td>
                        <td className="px-3 py-2">{e.name}</td>
                        <td className="px-3 py-2 text-zinc-600">{e.email}</td>
                        <td className="px-3 py-2 text-zinc-600">
                          {String(e.birthMonth).padStart(2, "0")}/
                          {String(e.birthDay).padStart(2, "0")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
              </div>
            </div>
          ) : null}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onConfirm}
              disabled={confirming || preview.accepted === 0}
              className="rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {confirming
                ? "Applying…"
                : `Confirm ${mode === "replace" ? "replace" : "merge"}`}
            </button>
            <button
              type="button"
              onClick={onCancel}
              disabled={confirming}
              className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
