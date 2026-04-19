import { FIXTURE_EMPLOYEES } from "./fixtures";
import { getStorage } from "./storage";
import type { Employee } from "./types";

const EMPLOYEES_KEY = "employees.json";

export async function getEmployees(): Promise<Employee[]> {
  const stored = await getStorage().readJson<Employee[]>(EMPLOYEES_KEY);
  if (stored && stored.length > 0) return stored;

  // First-run convenience: seed the local dev store with the fixture so
  // the calendar isn't empty before any upload has happened. Production
  // starts empty until HR uploads.
  if (!stored && process.env.NODE_ENV !== "production") {
    await getStorage().writeJson<Employee[]>(EMPLOYEES_KEY, FIXTURE_EMPLOYEES);
    return FIXTURE_EMPLOYEES;
  }

  return stored ?? [];
}

export async function setEmployees(employees: Employee[]): Promise<void> {
  await getStorage().writeJson<Employee[]>(EMPLOYEES_KEY, employees);
}

export async function removeEmployeeById(employeeId: string): Promise<void> {
  const current = (await getEmployees()).filter(
    (e) => e.employeeId !== employeeId,
  );
  await setEmployees(current);
}

export async function upsertEmployees(
  incoming: Employee[],
  mode: "replace" | "merge",
): Promise<void> {
  if (mode === "replace") {
    await setEmployees(incoming);
    return;
  }
  const current = await getEmployees();
  const byId = new Map(current.map((e) => [e.employeeId, e]));
  for (const emp of incoming) {
    byId.set(emp.employeeId, emp);
  }
  await setEmployees(Array.from(byId.values()));
}
