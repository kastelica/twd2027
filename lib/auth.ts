import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { getIdentity } from "../cursor/identity";
import { sql, sqlOne } from "./db";

export const ADMIN_COOKIE = "twd_admin";

function adminPassword(): string {
  return process.env.ADMIN_PASSWORD?.trim() ?? "";
}

export async function adminConfigured(): Promise<boolean> {
  return adminPassword() !== "";
}

function previewApp(): boolean {
  return (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
}

function previewViewerMayOpenAdmin(identity: Awaited<ReturnType<typeof getIdentity>>): boolean {
  return (
    identity.verified &&
    (identity.appVisibility === "private" || identity.appVisibility === "team")
  );
}

export async function previewAdminOpen(): Promise<boolean> {
  if (!previewApp()) return false;
  return previewViewerMayOpenAdmin(await getIdentity(await headers()));
}

async function requestPreviewAdmin(request: Request): Promise<boolean> {
  if (!previewApp()) return false;
  return previewViewerMayOpenAdmin(await getIdentity(request));
}

function safeEqual(a: Buffer, b: Buffer): boolean {
  if (a.length !== b.length) {
    timingSafeEqual(Buffer.alloc(32), Buffer.alloc(32));
    return false;
  }
  return timingSafeEqual(a, b);
}

export async function passwordMatches(input: string): Promise<boolean> {
  const expected = adminPassword();
  if (expected === "") return false;
  return safeEqual(Buffer.from(input), Buffer.from(expected));
}

async function sessionSecret(): Promise<string> {
  const existing = await sqlOne<{ value: string }>(
    "select value from app_settings where key = 'admin_session_secret'",
  );
  if (existing?.value) return existing.value;

  const created = randomBytes(32).toString("hex");
  await sql(
    `insert into app_settings (key, value) values ('admin_session_secret', $1)
     on conflict (key) do nothing`,
    [created],
  );
  const stored = await sqlOne<{ value: string }>(
    "select value from app_settings where key = 'admin_session_secret'",
  );
  if (!stored?.value) {
    throw new Error("Admin session secret is not available.");
  }
  return stored.value;
}

export async function adminToken(): Promise<string> {
  const secret = await sessionSecret();
  return createHmac("sha256", secret).update("twd-admin").digest("hex");
}

export async function tokenMatches(token: string | undefined): Promise<boolean> {
  if (!token || !(await adminConfigured())) return false;
  const expected = await adminToken();
  return safeEqual(Buffer.from(token), Buffer.from(expected));
}

export async function isAdmin(): Promise<boolean> {
  if (await previewAdminOpen()) return true;
  const jar = await cookies();
  return tokenMatches(jar.get(ADMIN_COOKIE)?.value);
}

export async function requestIsAdmin(request: Request): Promise<boolean> {
  if (await requestPreviewAdmin(request)) return true;
  const cookie = request.headers.get("cookie") ?? "";
  const match = cookie.match(/(?:^|;\s*)twd_admin=([^;]+)/);
  return tokenMatches(match?.[1]);
}
