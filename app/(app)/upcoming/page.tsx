import { monthAbbrev, todayInAppTz, upcomingBirthdays } from "@/lib/dates";
import { getEmployees } from "@/lib/employees";
import { Avatar } from "@/components/Avatar";

const UPCOMING_DAYS = 7;

export default async function UpcomingPage() {
  const today = todayInAppTz();
  const all = await getEmployees();
  const upcoming = upcomingBirthdays(all, today, UPCOMING_DAYS);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-rose-600">
          Upcoming
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">
          Next {UPCOMING_DAYS} days
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          {upcoming.length === 0
            ? "A quiet week ahead."
            : `${upcoming.length} ${upcoming.length === 1 ? "birthday" : "birthdays"} coming up.`}
        </p>
      </div>

      {upcoming.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="space-y-3">
          {upcoming.map((entry) => (
            <li
              key={entry.employee.employeeId}
              className="flex items-center gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition hover:border-rose-200 hover:shadow-md"
            >
              <Avatar
                name={entry.employee.name}
                seed={entry.employee.employeeId}
                size="lg"
              />
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold text-stone-900">
                  {entry.employee.name}
                </div>
                <a
                  href={`mailto:${entry.employee.email}`}
                  className="truncate text-sm text-stone-500 hover:text-rose-700 hover:underline"
                >
                  {entry.employee.email}
                </a>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-100">
                  {monthAbbrev(entry.month)} {entry.day}
                </span>
                <span className="text-xs text-stone-500">
                  in {entry.daysUntil}{" "}
                  {entry.daysUntil === 1 ? "day" : "days"}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-stone-200 bg-white/60 px-6 py-12 text-center">
      <span
        aria-hidden
        className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 text-stone-400"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-6 w-6"
        >
          <circle cx="12" cy="12" r="9" />
          <polyline points="12 7 12 12 15 14" />
        </svg>
      </span>
      <div className="space-y-0.5">
        <div className="font-medium text-stone-800">Nothing coming up</div>
        <div className="text-sm text-stone-500">
          No birthdays in the next 7 days.
        </div>
      </div>
    </div>
  );
}
