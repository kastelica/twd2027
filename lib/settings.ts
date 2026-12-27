import { getRecord, putRecord } from "./store";

type SettingRecord = { key: string; value: string };

export async function getSetting(key: string): Promise<string> {
  const row = await getRecord<SettingRecord>("settings", key);
  return row?.value?.trim() ?? "";
}

export async function setSetting(key: string, value: string): Promise<void> {
  await putRecord<SettingRecord>("settings", key, { key, value: value.trim() });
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
