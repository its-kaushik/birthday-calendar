import { employeesOnDate, monthName, todayInAppTz } from "@/lib/dates";
import { getEmployees } from "@/lib/employees";
import { Avatar } from "@/components/Avatar";

export default async function TodayPage() {
  const today = todayInAppTz();
  const all = await getEmployees();
  const employees = employeesOnDate(all, today.year, today.month, today.day);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-rose-600">
          Today
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">
          {monthName(today.month)} {today.day}
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          {employees.length === 0
            ? "No birthdays today — but something to look forward to tomorrow."
            : `${employees.length} ${employees.length === 1 ? "person is" : "people are"} celebrating today.`}
        </p>
      </div>

      {employees.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {employees.map((emp) => (
            <li
              key={emp.employeeId}
              className="flex items-center gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition hover:border-rose-200 hover:shadow-md"
            >
              <Avatar name={emp.name} seed={emp.employeeId} size="lg" />
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold text-stone-900">
                  {emp.name}
                </div>
                <a
                  href={`mailto:${emp.email}`}
                  className="truncate text-sm text-stone-500 hover:text-rose-700 hover:underline"
                >
                  {emp.email}
                </a>
              </div>
              <span
                aria-hidden
                className="hidden text-rose-500 sm:block"
                title="Birthday today"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <path d="M20 21v-7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7" />
                  <path d="M4 16h16" />
                  <path d="M9 12V8" />
                  <path d="M15 12V8" />
                  <circle cx="9" cy="6" r="1" fill="currentColor" />
                  <circle cx="15" cy="6" r="1" fill="currentColor" />
                </svg>
              </span>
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
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M3 10h18" />
          <path d="M8 3v4" />
          <path d="M16 3v4" />
        </svg>
      </span>
      <div className="space-y-0.5">
        <div className="font-medium text-stone-800">Quiet day</div>
        <div className="text-sm text-stone-500">
          Nobody has a birthday today.
        </div>
      </div>
    </div>
  );
}
