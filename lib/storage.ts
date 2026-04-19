import { promises as fs } from "node:fs";
import path from "node:path";
import { head, list, put } from "@vercel/blob";

export interface Storage {
  readJson<T>(key: string): Promise<T | null>;
  writeJson<T>(key: string, value: T): Promise<void>;
}

const LOCAL_ROOT = path.resolve(process.cwd(), ".data");

class LocalStorage implements Storage {
  private filePath(key: string) {
    return path.join(LOCAL_ROOT, key);
  }

  async readJson<T>(key: string): Promise<T | null> {
    try {
      const raw = await fs.readFile(this.filePath(key), "utf8");
      return JSON.parse(raw) as T;
    } catch (err) {
      if (isNotFound(err)) return null;
      throw err;
    }
  }

  async writeJson<T>(key: string, value: T): Promise<void> {
    const filePath = this.filePath(key);
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(value, null, 2), "utf8");
  }
}

class BlobStorage implements Storage {
  async readJson<T>(key: string): Promise<T | null> {
    const { blobs } = await list({ prefix: key, limit: 1 });
    const match = blobs.find((b) => b.pathname === key);
    if (!match) return null;
    const res = await fetch(match.url, { cache: "no-store" });
    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error(`Blob fetch failed: ${res.status}`);
    }
    return (await res.json()) as T;
  }

  async writeJson<T>(key: string, value: T): Promise<void> {
    await put(key, JSON.stringify(value), {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
    });
  }
}

function isNotFound(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code: string }).code === "ENOENT"
  );
}

// Prefer Vercel Blob when a token is configured; fall back to local FS for dev.
let instance: Storage | null = null;
export function getStorage(): Storage {
  if (!instance) {
    instance = process.env.BLOB_READ_WRITE_TOKEN
      ? new BlobStorage()
      : new LocalStorage();
  }
  return instance;
}

// Exposed so health/debug surfaces can reflect which backend is live.
export function storageBackend(): "blob" | "local" {
  return process.env.BLOB_READ_WRITE_TOKEN ? "blob" : "local";
}

// Re-exported so callers don't need to import @vercel/blob directly.
export { head };
