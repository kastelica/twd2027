import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { sqlOne } from "./db";

export const ADMIN_COOKIE = "twd_admin";

function adminPassword(): string {
  return process.env.ADMIN_PASSWORD?.trim() ?? "";
}

async function storedHash(): Promise<string> {
  const row = await sqlOne<{ value: string }>(
    "select value from app_settings where key = 'admin_password_hash'",
  );
  return row?.value?.trim() ?? "";
}

export async function adminConfigured(): Promise<boolean> {
  return adminPassword() !== "" || (await storedHash()) !== "";
}

function safeEqual(a: Buffer, b: Buffer): boolean {
  if (a.length !== b.length) {
    timingSafeEqual(Buffer.alloc(32), Buffer.alloc(32));
    return false;
  }
  return timingSafeEqual(a, b);
}

function hashMatches(input: string, stored: string): boolean {
  const [kind, salt, digest] = stored.split("$");
  if (kind !== "scrypt" || !salt || !digest) return false;
  const actual = scryptSync(input, salt, 32, { N: 2 ** 14, r: 8, p: 1 });
  return safeEqual(actual, Buffer.from(digest, "hex"));
}

export async function passwordMatches(input: string): Promise<boolean> {
  const expected = adminPassword();
  if (expected !== "") {
    return safeEqual(Buffer.from(input), Buffer.from(expected));
  }
  const stored = await storedHash();
  if (stored === "") return false;
  return hashMatches(input, stored);
}

async function adminSecret(): Promise<string> {
  return adminPassword() || (await storedHash());
}

export async function adminToken(): Promise<string> {
  const secret = await adminSecret();
  return createHmac("sha256", secret).update("twd-admin").digest("hex");
}

export async function tokenMatches(token: string | undefined): Promise<boolean> {
  if (!token || !(await adminConfigured())) return false;
  const expected = await adminToken();
  return safeEqual(Buffer.from(token), Buffer.from(expected));
}

export async function isAdmin(): Promise<boolean> {
  const jar = await cookies();
  return tokenMatches(jar.get(ADMIN_COOKIE)?.value);
}

export async function requestIsAdmin(request: Request): Promise<boolean> {
  const cookie = request.headers.get("cookie") ?? "";
  const match = cookie.match(/(?:^|;\s*)twd_admin=([^;]+)/);
  return tokenMatches(match?.[1]);
}
