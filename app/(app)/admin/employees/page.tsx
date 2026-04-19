import { getEmployees } from "@/lib/employees";
import { EmployeeTable } from "./EmployeeTable";

export default async function EmployeesAdminPage() {
  const employees = await getEmployees();
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Manage employees</h1>
        <p className="text-sm text-zinc-600">
          Remove entries you don&apos;t want in the calendar. A removed
          employee will reappear if included in a future upload.
        </p>
      </div>
      <EmployeeTable employees={employees} />
    </div>
  );
}
