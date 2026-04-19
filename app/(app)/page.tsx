import Link from "next/link";
import { Calendar } from "@/components/Calendar";
import { todayInAppTz } from "@/lib/dates";
import { getEmployees } from "@/lib/employees";

export default async function CalendarPage() {
  const [employees, today] = [await getEmployees(), todayInAppTz()];

  return (
    <div className="space-y-6">
      {employees.length === 0 ? (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-white/70 p-4 shadow-sm">
          <span
            aria-hidden
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600"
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
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </span>
          <div className="flex-1 text-sm">
            <div className="font-medium text-stone-900">
              No employees yet.
            </div>
            <div className="mt-0.5 text-stone-600">
              <Link
                href="/admin/upload"
                className="font-medium text-rose-700 hover:text-rose-800 hover:underline"
              >
                Upload an Excel file
              </Link>{" "}
              to populate the calendar.
            </div>
          </div>
        </div>
      ) : null}
      <Calendar employees={employees} today={today} />
    </div>
  );
}
