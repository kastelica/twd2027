import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "twd_admin";

function adminPassword(): string {
  return process.env.ADMIN_PASSWORD?.trim() ?? "";
}

export function adminConfigured(): boolean {
  return adminPassword() !== "";
}

export function passwordMatches(input: string): boolean {
  const expected = adminPassword();
  if (expected === "") return false;
  const a = Buffer.from(input);
  const b = Buffer.from(expected);
  if (a.length !== b.length) {
    timingSafeEqual(Buffer.alloc(32), Buffer.alloc(32));
    return false;
  }
  return timingSafeEqual(a, b);
}

export function adminToken(): string {
  const secret = adminPassword();
  return createHmac("sha256", secret).update("twd-admin").digest("hex");
}

export function tokenMatches(token: string | undefined): boolean {
  if (!token || !adminConfigured()) return false;
  const expected = adminToken();
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function isAdmin(): Promise<boolean> {
  const jar = await cookies();
  return tokenMatches(jar.get(ADMIN_COOKIE)?.value);
}

export function requestIsAdmin(request: Request): boolean {
  const cookie = request.headers.get("cookie") ?? "";
  const match = cookie.match(/(?:^|;\s*)twd_admin=([^;]+)/);
  return tokenMatches(match?.[1]);
}
