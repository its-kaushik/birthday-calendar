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

  const navBtn =
    "rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">
          {monthLabel(viewYear, viewMonth)}
        </h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prevMonth}
            aria-label="Previous month"
            className={navBtn}
          >
            ‹
          </button>
          <button type="button" onClick={goToday} className={navBtn}>
            Today
          </button>
          <button
            type="button"
            onClick={nextMonth}
            aria-label="Next month"
            className={navBtn}
          >
            ›
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-md border border-zinc-200">
        <div className="grid grid-cols-7 bg-zinc-50 text-center text-xs font-medium text-zinc-600">
          {WEEKDAY_HEADERS.map((d) => (
            <div key={d} className="py-2">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-px bg-zinc-200">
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
                  className="min-h-24 bg-zinc-50"
                />
              );
            }

            const hasBirthdays = count > 0;
            const commonCellClasses = "min-h-24 bg-white p-2 text-left";
            const dayLabel = (
              <div
                className={`text-sm ${
                  isToday
                    ? "flex h-7 w-7 items-center justify-center rounded-full bg-zinc-900 font-semibold text-white"
                    : "text-zinc-900"
                }`}
              >
                {dayNum}
              </div>
            );

            if (!hasBirthdays) {
              return (
                <div key={dayNum} className={commonCellClasses}>
                  {dayLabel}
                </div>
              );
            }

            return (
              <button
                key={dayNum}
                type="button"
                onClick={() => setSelectedDay(dayNum)}
                className={`${commonCellClasses} cursor-pointer transition-colors hover:bg-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-400`}
                aria-label={`${monthLabel(viewYear, viewMonth)} ${dayNum}, ${count} ${
                  count === 1 ? "birthday" : "birthdays"
                }`}
              >
                {dayLabel}
                <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-pink-100 px-2 py-0.5 text-xs font-medium text-pink-700">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-pink-500"
                    aria-hidden
                  />
                  {count}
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
