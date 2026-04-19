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
  const primaryBtn =
    "inline-flex items-center justify-center rounded-xl bg-stone-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-stone-800 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2";
  const secondaryBtn =
    "inline-flex items-center justify-center rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-700 shadow-sm transition-colors hover:border-stone-300 hover:text-stone-900 disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400";

  return (
    <div className="space-y-5">
      <form
        onSubmit={onPreview}
        className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
      >
        <div className="space-y-2">
          <label
            htmlFor="file"
            className="block text-sm font-medium text-stone-800"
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
            className="block w-full text-sm text-stone-700 file:mr-3 file:rounded-full file:border-0 file:bg-stone-900 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-stone-800"
          />
          {file ? (
            <p className="text-xs text-stone-500">
              Selected: <span className="font-medium">{file.name}</span> ·{" "}
              {(file.size / 1024).toFixed(1)} KB
            </p>
          ) : null}
        </div>

        <fieldset className="space-y-3">
          <legend className="text-sm font-medium text-stone-800">Mode</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            <ModeOption
              label="Replace"
              description="Discard existing list and use this file."
              checked={mode === "replace"}
              disabled={hasPreview || submitting || confirming}
              onChange={() => setMode("replace")}
            />
            <ModeOption
              label="Merge"
              description="Add new rows; update matches by Employee ID."
              checked={mode === "merge"}
              disabled={hasPreview || submitting || confirming}
              onChange={() => setMode("merge")}
            />
          </div>
        </fieldset>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="submit"
            disabled={!hasFile || submitting || confirming || hasPreview}
            className={primaryBtn}
          >
            {submitting ? "Previewing…" : "Preview"}
          </button>
          {hasPreview ? (
            <button
              type="button"
              onClick={() => reset()}
              disabled={confirming}
              className={secondaryBtn}
            >
              Start over
            </button>
          ) : null}
        </div>
      </form>

      {error ? (
        <Banner tone="error">{error}</Banner>
      ) : null}

      {successMessage ? (
        <Banner tone="success">{successMessage}</Banner>
      ) : null}

      {preview ? (
        <div className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-stone-900">
              Preview
            </h2>
            <div className="flex gap-2">
              <Pill tone="positive">
                {preview.accepted} to import
              </Pill>
              {preview.rejected > 0 ? (
                <Pill tone="negative">
                  {preview.rejected} skipped
                </Pill>
              ) : (
                <Pill tone="neutral">0 skipped</Pill>
              )}
            </div>
          </div>

          <p className="text-sm text-stone-600">
            {preview.accepted === 0
              ? "No valid rows found."
              : mode === "replace"
                ? `The current list will be fully replaced.`
                : `Rows will be added or updated by Employee ID.`}
          </p>

          {preview.rejected > 0 ? (
            <details className="rounded-xl bg-rose-50 p-4 text-sm ring-1 ring-rose-100">
              <summary className="cursor-pointer font-medium text-rose-900">
                Skipped rows ({preview.rejected})
              </summary>
              <ul className="mt-3 space-y-1.5 text-rose-800">
                {preview.rejectedDetails.map((r) => (
                  <li key={r.row} className="flex gap-2">
                    <span className="rounded-md bg-rose-100 px-1.5 text-xs font-semibold text-rose-700">
                      row {r.row}
                    </span>
                    <span>{r.reason}</span>
                  </li>
                ))}
              </ul>
            </details>
          ) : null}

          {preview.acceptedSample.length > 0 ? (
            <div className="space-y-2">
              <div className="text-sm font-medium text-stone-800">
                First {preview.acceptedSample.length} accepted row
                {preview.acceptedSample.length === 1 ? "" : "s"}
              </div>
              <div className="overflow-hidden rounded-xl ring-1 ring-stone-200">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-sm">
                    <thead className="bg-stone-50 text-left text-[11px] uppercase tracking-[0.12em] text-stone-500">
                      <tr>
                        <th className="px-3 py-2 font-semibold">ID</th>
                        <th className="px-3 py-2 font-semibold">Name</th>
                        <th className="px-3 py-2 font-semibold">Email</th>
                        <th className="px-3 py-2 font-semibold">Birthday</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {preview.acceptedSample.map((e) => (
                        <tr key={e.employeeId}>
                          <td className="px-3 py-2 font-mono text-xs text-stone-600">
                            {e.employeeId}
                          </td>
                          <td className="px-3 py-2 font-medium text-stone-900">
                            {e.name}
                          </td>
                          <td className="px-3 py-2 text-stone-600">
                            {e.email}
                          </td>
                          <td className="px-3 py-2 text-stone-600">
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

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={onConfirm}
              disabled={confirming || preview.accepted === 0}
              className="inline-flex items-center justify-center rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-rose-200 transition-all hover:bg-rose-700 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2"
            >
              {confirming
                ? "Applying…"
                : `Confirm ${mode === "replace" ? "replace" : "merge"}`}
            </button>
            <button
              type="button"
              onClick={onCancel}
              disabled={confirming}
              className={secondaryBtn}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function ModeOption({
  label,
  description,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  disabled: boolean;
  onChange: () => void;
}) {
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${
        checked
          ? "border-rose-300 bg-rose-50/60 ring-1 ring-rose-200"
          : "border-stone-200 bg-white hover:border-stone-300"
      } ${disabled ? "pointer-events-none opacity-60" : ""}`}
    >
      <input
        type="radio"
        name="mode"
        value={label.toLowerCase()}
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className="mt-1 accent-rose-600"
      />
      <span>
        <span className="block font-medium text-stone-900">{label}</span>
        <span className="block text-xs text-stone-500">{description}</span>
      </span>
    </label>
  );
}

function Pill({
  tone,
  children,
}: {
  tone: "positive" | "negative" | "neutral";
  children: React.ReactNode;
}) {
  const classes =
    tone === "positive"
      ? "bg-emerald-50 text-emerald-800 ring-emerald-200"
      : tone === "negative"
        ? "bg-rose-50 text-rose-800 ring-rose-200"
        : "bg-stone-100 text-stone-700 ring-stone-200";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${classes}`}
    >
      {children}
    </span>
  );
}

function Banner({
  tone,
  children,
}: {
  tone: "error" | "success";
  children: React.ReactNode;
}) {
  const classes =
    tone === "error"
      ? "bg-rose-50 text-rose-800 ring-rose-200"
      : "bg-emerald-50 text-emerald-800 ring-emerald-200";
  return (
    <div
      role={tone === "error" ? "alert" : undefined}
      className={`rounded-xl px-4 py-3 text-sm ring-1 ring-inset ${classes}`}
    >
      {children}
    </div>
  );
}
