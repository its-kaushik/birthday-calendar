import { getEmployees } from "@/lib/employees";
import { EmployeeTable } from "./EmployeeTable";

export default async function EmployeesAdminPage() {
  const employees = await getEmployees();
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-rose-600">
          Admin · Employees
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">
          Manage employees
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Remove entries you don&apos;t want in the calendar. A removed
          employee will reappear if included in a future upload.
        </p>
      </div>
      <EmployeeTable employees={employees} />
    </div>
  );
}
