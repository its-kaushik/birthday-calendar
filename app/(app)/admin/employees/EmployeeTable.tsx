"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { monthAbbrev } from "@/lib/dates";
import type { Employee } from "@/lib/types";
import { Avatar } from "@/components/Avatar";

export function EmployeeTable({ employees }: { employees: Employee[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return employees;
    return employees.filter(
      (e) =>
        e.employeeId.toLowerCase().includes(q) ||
        e.name.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q),
    );
  }, [employees, query]);

  async function onRemove(emp: Employee) {
    if (removingId) return;
    const ok = window.confirm(
      `Remove ${emp.name} from the calendar?\n\nTheir row will reappear if included in a future upload.`,
    );
    if (!ok) return;

    setRemovingId(emp.employeeId);
    setError(null);
    try {
      const res = await fetch("/api/employees/remove", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ employeeId: emp.employeeId }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body?.error ?? `Failed (HTTP ${res.status})`);
        return;
      }
      router.refresh();
    } catch {
      setError("Network error while removing.");
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="search"
            placeholder="Search by name, ID, or email"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="block w-full rounded-xl border border-stone-200 bg-white py-2 pl-9 pr-3 text-sm text-stone-900 shadow-sm outline-none placeholder:text-stone-400 focus:border-rose-300 focus:ring-2 focus:ring-rose-300"
          />
        </div>
        <span className="text-sm text-stone-500">
          Showing{" "}
          <span className="font-medium text-stone-700">{filtered.length}</span>{" "}
          of {employees.length}
        </span>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800 ring-1 ring-inset ring-rose-200"
        >
          {error}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        {employees.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="mx-auto mb-2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-stone-100 text-stone-400">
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
              </svg>
            </div>
            <div className="text-sm font-medium text-stone-800">
              No employees yet
            </div>
            <div className="text-sm text-stone-500">
              Upload an Excel file to get started.
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-stone-500">
            No matches for &ldquo;{query}&rdquo;.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-stone-50 text-left text-[11px] uppercase tracking-[0.12em] text-stone-500">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Employee</th>
                  <th className="px-4 py-2.5 font-semibold">Email</th>
                  <th className="px-4 py-2.5 font-semibold">Birthday</th>
                  <th className="px-4 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filtered.map((emp) => (
                  <tr key={emp.employeeId} className="hover:bg-stone-50/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar
                          name={emp.name}
                          seed={emp.employeeId}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="truncate font-medium text-stone-900">
                            {emp.name}
                          </div>
                          <div className="font-mono text-[11px] text-stone-500">
                            {emp.employeeId}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-stone-600">{emp.email}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-100">
                        {monthAbbrev(emp.birthMonth)} {emp.birthDay}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onRemove(emp)}
                        disabled={removingId === emp.employeeId}
                        className="inline-flex items-center gap-1 rounded-lg border border-transparent px-2.5 py-1 text-sm font-medium text-rose-700 transition-colors hover:border-rose-200 hover:bg-rose-50 disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                      >
                        {removingId === emp.employeeId
                          ? "Removing…"
                          : "Remove"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
