"use client";

import { useMemo, useState } from "react";
import type { Employee, YMD } from "@/lib/types";
import {
  birthdayOccurrenceInYear,
  dayOfWeekMondayFirst,
  daysInMonth,
  employeesOnDate,
  monthLabel,
} from "@/lib/dates";
import { DateDetailModal } from "./DateDetailModal";

const WEEKDAY_HEADERS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

type Props = {
  employees: Employee[];
  today: YMD;
};

export function Calendar({ employees, today }: Props) {
  const [viewYear, setViewYear] = useState(today.year);
  const [viewMonth, setViewMonth] = useState(today.month);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const countByDay = useMemo(() => {
    const map = new Map<number, number>();
    for (const emp of employees) {
      const occ = birthdayOccurrenceInYear(
        emp.birthMonth,
        emp.birthDay,
        viewYear,
      );
      if (occ.month === viewMonth) {
        map.set(occ.day, (map.get(occ.day) ?? 0) + 1);
      }
    }
    return map;
  }, [employees, viewYear, viewMonth]);

  const selectedEmployees = useMemo(() => {
    if (selectedDay == null) return [];
    return employeesOnDate(employees, viewYear, viewMonth, selectedDay);
  }, [employees, viewYear, viewMonth, selectedDay]);

  const leadingBlanks = dayOfWeekMondayFirst(viewYear, viewMonth, 1);
  const monthDays = daysInMonth(viewYear, viewMonth);
  const totalCells = Math.ceil((leadingBlanks + monthDays) / 7) * 7;

  function prevMonth() {
    if (viewMonth === 1) {
      setViewYear((y) => y - 1);
      setViewMonth(12);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (viewMonth === 12) {
      setViewYear((y) => y + 1);
      setViewMonth(1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  function goToday() {
    setViewYear(today.year);
    setViewMonth(today.month);
  }

  const isViewingCurrentMonth =
    viewYear === today.year && viewMonth === today.month;

  const totalThisMonth = Array.from(countByDay.values()).reduce(
    (sum, n) => sum + n,
    0,
  );

  const iconBtn =
    "inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-600 shadow-sm transition-colors hover:border-stone-300 hover:text-stone-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-rose-600">
            Calendar
          </p>
          <h1 className="font-display text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">
            {monthLabel(viewYear, viewMonth)}
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            {totalThisMonth === 0
              ? "No birthdays this month."
              : `${totalThisMonth} ${totalThisMonth === 1 ? "birthday" : "birthdays"} this month.`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prevMonth}
            aria-label="Previous month"
            className={iconBtn}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <button
            type="button"
            onClick={goToday}
            disabled={isViewingCurrentMonth}
            className="rounded-full border border-stone-200 bg-white px-4 py-1.5 text-sm font-medium text-stone-700 shadow-sm transition-colors hover:border-stone-300 hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
          >
            Today
          </button>
          <button
            type="button"
            onClick={nextMonth}
            aria-label="Next month"
            className={iconBtn}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white/80 shadow-sm backdrop-blur">
        <div className="grid grid-cols-7 border-b border-stone-100 bg-stone-50/60 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-500">
          {WEEKDAY_HEADERS.map((d) => (
            <div key={d} className="py-3">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1 p-1 sm:gap-1.5 sm:p-2">
          {Array.from({ length: totalCells }).map((_, index) => {
            const dayNum = index - leadingBlanks + 1;
            const inMonth = dayNum >= 1 && dayNum <= monthDays;
            const count = inMonth ? (countByDay.get(dayNum) ?? 0) : 0;
            const isToday =
              inMonth &&
              viewYear === today.year &&
              viewMonth === today.month &&
              dayNum === today.day;

            if (!inMonth) {
              return (
                <div
                  key={`blank-${index}`}
                  aria-hidden
                  className="min-h-20 rounded-xl sm:min-h-24"
                />
              );
            }

            const hasBirthdays = count > 0;

            const tileBase =
              "group flex min-h-20 flex-col justify-between rounded-xl p-2 text-left transition sm:min-h-24 sm:p-3";
            const tileStatic = hasBirthdays
              ? "bg-gradient-to-br from-rose-50 to-amber-50 ring-1 ring-inset ring-rose-100"
              : "bg-stone-50/40";
            const tileInteractive = hasBirthdays
              ? "hover:from-rose-100 hover:to-amber-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
              : "";

            const dayNumberEl = isToday ? (
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-rose-500 text-sm font-semibold text-white shadow-sm">
                {dayNum}
              </span>
            ) : (
              <span
                className={`text-sm ${hasBirthdays ? "font-semibold text-stone-900" : "text-stone-600"}`}
              >
                {dayNum}
              </span>
            );

            if (!hasBirthdays) {
              return (
                <div key={dayNum} className={`${tileBase} ${tileStatic}`}>
                  {dayNumberEl}
                </div>
              );
            }

            return (
              <button
                key={dayNum}
                type="button"
                onClick={() => setSelectedDay(dayNum)}
                className={`${tileBase} ${tileStatic} ${tileInteractive}`}
                aria-label={`${monthLabel(viewYear, viewMonth)} ${dayNum}, ${count} ${
                  count === 1 ? "birthday" : "birthdays"
                }`}
              >
                {dayNumberEl}
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-rose-700">
                  <svg
                    aria-hidden
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-3.5 w-3.5 text-rose-500"
                  >
                    <path d="M20 21v-7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7" />
                    <path d="M4 16h16" />
                    <path d="M9 12V8" />
                    <path d="M15 12V8" />
                    <circle cx="9" cy="6" r="1" fill="currentColor" />
                    <circle cx="15" cy="6" r="1" fill="currentColor" />
                  </svg>
                  {count} {count === 1 ? "birthday" : "birthdays"}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {selectedDay != null ? (
        <DateDetailModal
          month={viewMonth}
          day={selectedDay}
          employees={selectedEmployees}
          onClose={() => setSelectedDay(null)}
        />
      ) : null}
    </div>
  );
}
