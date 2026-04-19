import type { Employee, YMD } from "./types";

const APP_TIMEZONE = process.env.APP_TIMEZONE ?? "Asia/Kolkata";

export function todayInAppTz(): YMD {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (t: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === t)!.value);
  return { year: get("year"), month: get("month"), day: get("day") };
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function dayOfWeekMondayFirst(
  year: number,
  month: number,
  day: number,
): number {
  const sundayFirst = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return (sundayFirst + 6) % 7;
}

export function birthdayOccurrenceInYear(
  birthMonth: number,
  birthDay: number,
  year: number,
): { month: number; day: number } {
  if (birthMonth === 2 && birthDay === 29 && !isLeapYear(year)) {
    return { month: 3, day: 1 };
  }
  return { month: birthMonth, day: birthDay };
}

export function employeesOnDate(
  employees: Employee[],
  year: number,
  month: number,
  day: number,
): Employee[] {
  return employees.filter((emp) => {
    const occ = birthdayOccurrenceInYear(emp.birthMonth, emp.birthDay, year);
    return occ.month === month && occ.day === day;
  });
}

export function daysBetween(from: YMD, to: YMD): number {
  const a = Date.UTC(from.year, from.month - 1, from.day);
  const b = Date.UTC(to.year, to.month - 1, to.day);
  return Math.round((b - a) / 86_400_000);
}

export function addDays(from: YMD, n: number): YMD {
  const d = new Date(Date.UTC(from.year, from.month - 1, from.day));
  d.setUTCDate(d.getUTCDate() + n);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
  };
}

export function monthLabel(year: number, month: number): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, 1));
}

export function monthName(month: number): string {
  return new Intl.DateTimeFormat("en-US", { month: "long" }).format(
    new Date(2000, month - 1, 1),
  );
}

export function monthAbbrev(month: number): string {
  return new Intl.DateTimeFormat("en-US", { month: "short" }).format(
    new Date(2000, month - 1, 1),
  );
}

export function nextBirthdayOccurrence(
  emp: { birthMonth: number; birthDay: number },
  from: YMD,
): YMD {
  const thisYear = birthdayOccurrenceInYear(
    emp.birthMonth,
    emp.birthDay,
    from.year,
  );
  const thisYearYMD: YMD = {
    year: from.year,
    month: thisYear.month,
    day: thisYear.day,
  };
  if (daysBetween(from, thisYearYMD) >= 0) {
    return thisYearYMD;
  }
  const nextYear = birthdayOccurrenceInYear(
    emp.birthMonth,
    emp.birthDay,
    from.year + 1,
  );
  return {
    year: from.year + 1,
    month: nextYear.month,
    day: nextYear.day,
  };
}

export interface UpcomingEntry {
  employee: Employee;
  month: number;
  day: number;
  daysUntil: number;
}

export function upcomingBirthdays(
  employees: Employee[],
  today: YMD,
  days: number,
): UpcomingEntry[] {
  const entries: UpcomingEntry[] = [];
  for (const emp of employees) {
    const occ = nextBirthdayOccurrence(emp, today);
    const daysUntil = daysBetween(today, occ);
    if (daysUntil >= 1 && daysUntil <= days) {
      entries.push({
        employee: emp,
        month: occ.month,
        day: occ.day,
        daysUntil,
      });
    }
  }
  entries.sort((a, b) => {
    if (a.daysUntil !== b.daysUntil) return a.daysUntil - b.daysUntil;
    return a.employee.name.localeCompare(b.employee.name);
  });
  return entries;
}
