"use client";

import { useEffect, useRef } from "react";
import type { Employee } from "@/lib/types";
import { monthName } from "@/lib/dates";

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

  const heading = `${monthName(month)} ${day}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="date-detail-title"
    >
      <div
        className="flex max-h-[85vh] w-full max-w-md flex-col rounded-lg bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h2 id="date-detail-title" className="text-lg font-semibold">
              {heading}
            </h2>
            <p className="text-sm text-zinc-600">
              {employees.length}{" "}
              {employees.length === 1 ? "birthday" : "birthdays"}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
          >
            <span aria-hidden>×</span>
          </button>
        </div>
        {employees.length === 0 ? (
          <p className="text-sm text-zinc-600">No birthdays on this date.</p>
        ) : (
          <ul className="-mx-2 space-y-3 overflow-y-auto px-2">
            {employees.map((emp) => (
              <li key={emp.employeeId} className="flex flex-col">
                <span className="font-medium text-zinc-900">{emp.name}</span>
                <a
                  href={`mailto:${emp.email}`}
                  className="text-sm text-zinc-600 hover:text-zinc-900 hover:underline"
                >
                  {emp.email}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
