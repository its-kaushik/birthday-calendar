import { promises as fs } from "node:fs";
import path from "node:path";
import { put } from "@vercel/blob";
import { getStorage, storageBackend } from "./storage";
import type { RejectionDetail } from "./excel";

const LOG_KEY = "uploads/log.json";
const MAX_LOG_ENTRIES = 100;

export interface UploadLogEntry {
  uploadId: string;
  uploadedAt: string;
  filename: string;
  mode: "replace" | "merge";
  rowsAccepted: number;
  rowsRejected: number;
  rejections: RejectionDetail[];
  archiveKey: string;
  archiveUrl: string | null;
}

export async function getUploadLog(): Promise<UploadLogEntry[]> {
  return (
    (await getStorage().readJson<UploadLogEntry[]>(LOG_KEY)) ?? []
  );
}

export async function getMostRecentUpload(): Promise<UploadLogEntry | null> {
  const entries = await getUploadLog();
  return entries[0] ?? null;
}

export async function appendLogEntry(entry: UploadLogEntry): Promise<void> {
  const existing = await getUploadLog();
  existing.unshift(entry);
  const trimmed = existing.slice(0, MAX_LOG_ENTRIES);
  await getStorage().writeJson<UploadLogEntry[]>(LOG_KEY, trimmed);
}

export async function archiveOriginalUpload(
  buffer: Buffer,
  filename: string,
): Promise<{ archiveKey: string; archiveUrl: string | null }> {
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "_") || "upload.xlsx";
  const archiveKey = `uploads/${timestamp}-${safeName}`;

  if (storageBackend() === "blob") {
    const result = await put(archiveKey, buffer, {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: false,
      contentType:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    return { archiveKey, archiveUrl: result.url };
  }

  const localPath = path.resolve(process.cwd(), ".data", archiveKey);
  await fs.mkdir(path.dirname(localPath), { recursive: true });
  await fs.writeFile(localPath, buffer);
  return { archiveKey, archiveUrl: null };
}
