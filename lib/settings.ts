import { db, usingDatabase } from "./db";

export async function getSetting(key: string): Promise<string> {
  if (usingDatabase()) {
    const rows = await db()`select value from twd.settings where key = ${key}`;
    return String(rows[0]?.value ?? "").trim();
  }
  return "";
}

export async function setSetting(key: string, value: string): Promise<void> {
  if (!usingDatabase()) {
    throw new Error("Settings can be saved when DATABASE_URL is set.");
  }
  await db()`
    insert into twd.settings (key, value, updated_at)
    values (${key}, ${value.trim()}, now())
    on conflict (key) do update set value = excluded.value, updated_at = now()
  `;
}

export async function getMembershipUrl(): Promise<string> {
  const fromAdmin = await getSetting("membership_url");
  if (fromAdmin) return fromAdmin;
  return process.env.MEMBERSHIP_URL?.trim() ?? "";
}

export function isSafeHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}
