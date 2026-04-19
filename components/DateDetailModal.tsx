"use client";

import { useEffect, useRef } from "react";
import type { Employee } from "@/lib/types";
import { monthName } from "@/lib/dates";
import { Avatar } from "./Avatar";

type Props = {
  month: number;
  day: number;
  employees: Employee[];
  onClose: () => void;
};

export function DateDetailModal({ month, day, employees, onClose }: Props) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeBtnRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = originalOverflow;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/30 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="date-detail-title"
    >
      <div
        className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-stone-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-gradient-to-br from-rose-100 via-white to-amber-50 px-6 pb-5 pt-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-rose-600">
                Birthdays on
              </p>
              <h2
                id="date-detail-title"
                className="font-display text-3xl font-semibold tracking-tight text-stone-900"
              >
                {monthName(month)} {day}
              </h2>
              <p className="mt-1 text-sm text-stone-600">
                {employees.length}{" "}
                {employees.length === 1 ? "person" : "people"}
              </p>
            </div>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-stone-500 shadow-sm transition-colors hover:bg-white hover:text-stone-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
            >
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 pb-6 pt-4">
          {employees.length === 0 ? (
            <p className="text-sm text-stone-500">
              No birthdays on this date.
            </p>
          ) : (
            <ul className="space-y-3">
              {employees.map((emp) => (
                <li
                  key={emp.employeeId}
                  className="flex items-center gap-3 rounded-xl bg-stone-50 p-3 ring-1 ring-stone-100"
                >
                  <Avatar name={emp.name} seed={emp.employeeId} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium text-stone-900">
                      {emp.name}
                    </div>
                    <a
                      href={`mailto:${emp.email}`}
                      className="truncate text-sm text-stone-500 hover:text-stone-800 hover:underline"
                    >
                      {emp.email}
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
