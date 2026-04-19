"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { monthAbbrev } from "@/lib/dates";
import type { Employee } from "@/lib/types";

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
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <input
          type="search"
          placeholder="Search by name, ID, or email"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 sm:max-w-sm"
        />
        <div className="whitespace-nowrap text-sm text-zinc-500">
          {filtered.length} of {employees.length}
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-md border border-zinc-200 bg-white">
        {employees.length === 0 ? (
          <div className="p-8 text-center text-sm text-zinc-600">
            No employees yet. Upload an Excel file to get started.
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-zinc-600">
            No matches for &ldquo;{query}&rdquo;.
          </div>
        ) : (
          <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="bg-zinc-50 text-left text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-3 py-2 font-medium">ID</th>
                <th className="px-3 py-2 font-medium">Name</th>
                <th className="px-3 py-2 font-medium">Email</th>
                <th className="px-3 py-2 font-medium">Birthday</th>
                <th className="px-3 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {filtered.map((emp) => (
                <tr key={emp.employeeId}>
                  <td className="px-3 py-2 font-mono text-xs text-zinc-700">
                    {emp.employeeId}
                  </td>
                  <td className="px-3 py-2 font-medium text-zinc-900">
                    {emp.name}
                  </td>
                  <td className="px-3 py-2 text-zinc-600">{emp.email}</td>
                  <td className="px-3 py-2 text-zinc-600">
                    {monthAbbrev(emp.birthMonth)} {emp.birthDay}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <button
                      type="button"
                      onClick={() => onRemove(emp)}
                      disabled={removingId === emp.employeeId}
                      className="text-sm font-medium text-red-600 hover:text-red-700 hover:underline disabled:opacity-60"
                    >
                      {removingId === emp.employeeId ? "Removing…" : "Remove"}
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
