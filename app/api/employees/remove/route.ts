import { requireAuth } from "@/lib/session";
import { removeEmployeeById } from "@/lib/employees";

export const runtime = "nodejs";

export async function POST(request: Request) {
  await requireAuth();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const employeeId =
    body && typeof body === "object" && "employeeId" in body
      ? (body as { employeeId: unknown }).employeeId
      : undefined;

  if (typeof employeeId !== "string" || employeeId.length === 0) {
    return Response.json(
      { error: "employeeId is required" },
      { status: 400 },
    );
  }

  await removeEmployeeById(employeeId);
  return new Response(null, { status: 204 });
}
