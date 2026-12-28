import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "twd_admin";

function adminPassword(): string {
  return process.env.ADMIN_PASSWORD?.trim() ?? "";
}

export async function adminConfigured(): Promise<boolean> {
  return adminPassword() !== "";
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

function sessionSecret(): string {
  const fromEnv = process.env.ADMIN_SESSION_SECRET?.trim() ?? "";
  if (fromEnv !== "") return fromEnv;
  const password = adminPassword();
  if (password === "") {
    throw new Error("Admin session secret is not available.");
  }
  return createHmac("sha256", password).update("twd-admin-session").digest("hex");
}

export async function adminToken(): Promise<string> {
  return createHmac("sha256", sessionSecret()).update("twd-admin").digest("hex");
}

export async function tokenMatches(token: string | undefined): Promise<boolean> {
  if (!token || !(await adminConfigured())) return false;
  const expected = await adminToken();
  return safeEqual(Buffer.from(token), Buffer.from(expected));
}

export async function isAdmin(): Promise<boolean> {
  const jar = await cookies();
  if (await tokenMatches(jar.get(ADMIN_COOKIE)?.value)) return true;
  const { getSignedIn } = await import("./session");
  const signedIn = await getSignedIn();
  return Boolean(signedIn?.isAdmin);
}

export async function requestIsAdmin(request: Request): Promise<boolean> {
  const cookie = request.headers.get("cookie") ?? "";
  const match = cookie.match(/(?:^|;\s*)twd_admin=([^;]+)/);
  if (await tokenMatches(match?.[1])) return true;
  return isAdmin();
}
