import Link from "next/link";
import { Calendar } from "@/components/Calendar";
import { todayInAppTz } from "@/lib/dates";
import { getEmployees } from "@/lib/employees";

export default async function CalendarPage() {
  const [employees, today] = [await getEmployees(), todayInAppTz()];

  return (
    <div className="space-y-4">
      {employees.length === 0 ? (
        <div className="rounded-md border border-dashed border-zinc-300 bg-zinc-50 p-4 text-sm text-zinc-700">
          No employees yet.{" "}
          <Link
            href="/admin/upload"
            className="font-medium text-zinc-900 underline hover:no-underline"
          >
            Upload an Excel file
          </Link>{" "}
          to populate the calendar.
        </div>
      ) : null}
      <Calendar employees={employees} today={today} />
    </div>
  );
}
