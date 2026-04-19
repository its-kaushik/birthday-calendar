import {
  employeesOnDate,
  monthName,
  todayInAppTz,
} from "@/lib/dates";
import { getEmployees } from "@/lib/employees";

export default async function TodayPage() {
  const today = todayInAppTz();
  const all = await getEmployees();
  const employees = employeesOnDate(all, today.year, today.month, today.day);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Today</h1>
        <p className="text-sm text-zinc-600">
          {monthName(today.month)} {today.day}, {today.year}
        </p>
      </div>
      {employees.length === 0 ? (
        <div className="rounded-md border border-dashed border-zinc-300 bg-zinc-50 p-8 text-center text-zinc-600">
          No birthdays today.
        </div>
      ) : (
        <ul className="divide-y divide-zinc-200 overflow-hidden rounded-md border border-zinc-200 bg-white">
          {employees.map((emp) => (
            <li key={emp.employeeId} className="flex flex-col px-4 py-3">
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
  );
}
