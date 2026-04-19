import {
  monthAbbrev,
  todayInAppTz,
  upcomingBirthdays,
} from "@/lib/dates";
import { getEmployees } from "@/lib/employees";

const UPCOMING_DAYS = 7;

export default async function UpcomingPage() {
  const today = todayInAppTz();
  const all = await getEmployees();
  const upcoming = upcomingBirthdays(all, today, UPCOMING_DAYS);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Upcoming</h1>
        <p className="text-sm text-zinc-600">Next {UPCOMING_DAYS} days</p>
      </div>
      {upcoming.length === 0 ? (
        <div className="rounded-md border border-dashed border-zinc-300 bg-zinc-50 p-8 text-center text-zinc-600">
          No birthdays in the next {UPCOMING_DAYS} days.
        </div>
      ) : (
        <ul className="divide-y divide-zinc-200 overflow-hidden rounded-md border border-zinc-200 bg-white">
          {upcoming.map((entry) => (
            <li
              key={entry.employee.employeeId}
              className="flex items-center justify-between gap-4 px-4 py-3"
            >
              <div className="flex min-w-0 flex-col">
                <span className="truncate font-medium text-zinc-900">
                  {entry.employee.name}
                </span>
                <a
                  href={`mailto:${entry.employee.email}`}
                  className="truncate text-sm text-zinc-600 hover:text-zinc-900 hover:underline"
                >
                  {entry.employee.email}
                </a>
              </div>
              <div className="shrink-0 text-right">
                <div className="text-sm font-medium text-zinc-900">
                  {monthAbbrev(entry.month)} {entry.day}
                </div>
                <div className="text-xs text-zinc-500">
                  in {entry.daysUntil}{" "}
                  {entry.daysUntil === 1 ? "day" : "days"}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
