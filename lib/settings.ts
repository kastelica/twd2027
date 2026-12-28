import { friendlyWriteError, getSupabase, logDbError, requireSupabase, usingSupabase } from "./db";

export async function getSetting(key: string): Promise<string> {
  if (!usingSupabase()) return "";
  try {
    const { data, error } = await requireSupabase()
      .from("settings")
      .select("value")
      .eq("key", key)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return String(data?.value ?? "").trim();
  } catch (error) {
    logDbError("getSetting", error);
    return "";
  }
}

export async function setSetting(key: string, value: string): Promise<void> {
  if (!usingSupabase() || !getSupabase()) throw friendlyWriteError();
  try {
    const { error } = await requireSupabase().from("settings").upsert(
      {
        key,
        value: value.trim(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" },
    );
    if (error) throw new Error(error.message);
  } catch (error) {
    logDbError("setSetting", error);
    throw friendlyWriteError();
  }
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
