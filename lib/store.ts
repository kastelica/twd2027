import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { get, list, put } from "@vercel/blob";

export class StorageError extends Error {
  constructor(message = "This form cannot save right now. Storage is not available.") {
    super(message);
    this.name = "StorageError";
  }
}

const PREFIX = "twd";
const LOCAL_ROOT = path.join(process.cwd(), ".data");

function blobToken(): string {
  return process.env.BLOB_READ_WRITE_TOKEN?.trim() ?? "";
}

function onVercel(): boolean {
  return (process.env.VERCEL?.trim() ?? "") !== "";
}

function safeId(id: string): string {
  const cleaned = id.replace(/[^a-zA-Z0-9._-]/g, "_");
  if (!cleaned) throw new StorageError("Could not save that record.");
  return cleaned;
}

function blobPath(collection: string, id: string): string {
  return `${PREFIX}/${collection}/${safeId(id)}.json`;
}

function localPath(collection: string, id: string): string {
  return path.join(LOCAL_ROOT, collection, `${safeId(id)}.json`);
}

export function storageMode(): "blob" | "local" | "none" {
  if (blobToken() !== "") return "blob";
  if (!onVercel()) return "local";
  return "none";
}

export function storageWritable(): boolean {
  return storageMode() !== "none";
}

async function readBlobJson<T>(pathname: string): Promise<T | null> {
  const result = await get(pathname, { access: "private", useCache: false });
  if (!result?.stream) return null;
  const text = await new Response(result.stream).text();
  return JSON.parse(text) as T;
}

export async function putRecord<T>(collection: string, id: string, value: T): Promise<void> {
  const mode = storageMode();
  if (mode === "none") {
    throw new StorageError(
      "This form cannot save right now. Connect a Blob store in Vercel Storage, then redeploy.",
    );
  }
  const body = `${JSON.stringify(value, null, 2)}\n`;
  try {
    if (mode === "blob") {
      await put(blobPath(collection, id), body, {
        access: "private",
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: "application/json",
        cacheControlMaxAge: 60,
      });
      return;
    }
    const file = localPath(collection, id);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, body);
  } catch (error) {
    if (error instanceof StorageError) throw error;
    throw new StorageError(
      "This form cannot save right now. Storage is not available.",
    );
  }
}

export async function getRecord<T>(collection: string, id: string): Promise<T | null> {
  const mode = storageMode();
  if (mode === "none") return null;
  try {
    if (mode === "blob") {
      return await readBlobJson<T>(blobPath(collection, id));
    }
    const text = await readFile(localPath(collection, id), "utf8");
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export async function listRecords<T>(collection: string): Promise<T[]> {
  const mode = storageMode();
  if (mode === "none") return [];
  try {
    if (mode === "blob") {
      const records: T[] = [];
      let cursor: string | undefined;
      do {
        const page = await list({
          prefix: `${PREFIX}/${collection}/`,
          cursor,
          limit: 1000,
        });
        for (const blob of page.blobs) {
          const value = await readBlobJson<T>(blob.pathname);
          if (value) records.push(value);
        }
        cursor = page.hasMore ? page.cursor : undefined;
      } while (cursor);
      return records;
    }
    const dir = path.join(LOCAL_ROOT, collection);
    const files = (await readdir(dir).catch(() => [])).filter((name) => name.endsWith(".json"));
    const records: T[] = [];
    for (const file of files) {
      try {
        records.push(JSON.parse(await readFile(path.join(dir, file), "utf8")) as T);
      } catch {
        // Skip a damaged local record rather than failing the page.
      }
    }
    return records;
  } catch {
    return [];
  }
}
