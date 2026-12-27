import { sql, sqlOne } from "./db";

export async function getSetting(key: string): Promise<string> {
  const row = await sqlOne<{ value: string }>(
    "select value from app_settings where key = $1",
    [key],
  );
  return row?.value?.trim() ?? "";
}

export async function setSetting(key: string, value: string): Promise<void> {
  await sql(
    `insert into app_settings (key, value, updated_at)
     values ($1, $2, now())
     on conflict (key) do update set value = excluded.value, updated_at = now()`,
    [key, value.trim()],
  );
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
