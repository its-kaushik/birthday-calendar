import { requireAuth } from "@/lib/session";
import { parseWorkbook } from "@/lib/excel";
import { upsertEmployees } from "@/lib/employees";
import { appendLogEntry, archiveOriginalUpload } from "@/lib/upload-log";

export const runtime = "nodejs";

const MAX_FILE_BYTES = 4 * 1024 * 1024;
const MAX_PREVIEW_REJECTIONS = 100;

export async function POST(request: Request) {
  await requireAuth();

  const formData = await request.formData();
  const file = formData.get("file");
  const mode = formData.get("mode");
  const dryRun = formData.get("dryRun") === "1";

  if (!(file instanceof File)) {
    return Response.json({ error: "No file uploaded" }, { status: 400 });
  }
  if (file.size === 0) {
    return Response.json({ error: "File is empty" }, { status: 400 });
  }
  if (file.size > MAX_FILE_BYTES) {
    return Response.json(
      { error: `File too large (max ${MAX_FILE_BYTES / 1024 / 1024} MB)` },
      { status: 413 },
    );
  }
  if (mode !== "replace" && mode !== "merge") {
    return Response.json({ error: "Invalid mode" }, { status: 400 });
  }

  let arrayBuffer: ArrayBuffer;
  try {
    arrayBuffer = await file.arrayBuffer();
  } catch {
    return Response.json({ error: "Could not read file" }, { status: 400 });
  }

  let parsed;
  try {
    parsed = await parseWorkbook(arrayBuffer);
  } catch (err) {
    console.error("parseWorkbook failed", err);
    return Response.json(
      { error: "Could not parse the file as an .xlsx workbook" },
      { status: 400 },
    );
  }

  if (dryRun) {
    return Response.json({
      accepted: parsed.accepted.length,
      rejected: parsed.rejected.length,
      rejectedDetails: parsed.rejected.slice(0, MAX_PREVIEW_REJECTIONS),
      acceptedSample: parsed.accepted.slice(0, 10),
    });
  }

  if (parsed.accepted.length === 0) {
    return Response.json(
      { error: "No valid rows to import" },
      { status: 400 },
    );
  }

  const archive = await archiveOriginalUpload(
    Buffer.from(arrayBuffer),
    file.name,
  );
  await upsertEmployees(parsed.accepted, mode);
  await appendLogEntry({
    uploadId: archive.archiveKey,
    uploadedAt: new Date().toISOString(),
    filename: file.name,
    mode,
    rowsAccepted: parsed.accepted.length,
    rowsRejected: parsed.rejected.length,
    rejections: parsed.rejected,
    archiveKey: archive.archiveKey,
    archiveUrl: archive.archiveUrl,
  });

  return Response.json({
    ok: true,
    accepted: parsed.accepted.length,
    rejected: parsed.rejected.length,
  });
}
