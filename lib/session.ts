import { cookies } from "next/headers";
import { requireSupabase } from "./db";
import { normalizeEmail } from "./ids";
import { getPerson, upsertPerson } from "./queries";
import type { Person } from "./types";

export const ACCESS_COOKIE = "twd_access";
export const REFRESH_COOKIE = "twd_refresh";

export type SignedIn = {
  userId: string;
  email: string;
  person: Person;
  isAdmin: boolean;
  isHost: boolean;
};

function cookieBase() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: process.env.NODE_ENV === "production",
  };
}

export async function setSessionCookies(access: string, refresh: string): Promise<void> {
  const jar = await cookies();
  jar.set(ACCESS_COOKIE, access, { ...cookieBase(), maxAge: 60 * 60 });
  jar.set(REFRESH_COOKIE, refresh, { ...cookieBase(), maxAge: 60 * 60 * 24 * 30 });
}

export async function clearSessionCookies(): Promise<void> {
  const jar = await cookies();
  jar.delete(ACCESS_COOKIE);
  jar.delete(REFRESH_COOKIE);
}

async function userFromAccess(access: string) {
  const { data, error } = await requireSupabase().auth.getUser(access);
  if (error || !data.user?.email) return null;
  return data.user;
}

export async function readSessionUser(): Promise<{ id: string; email: string } | null> {
  const jar = await cookies();
  const access = jar.get(ACCESS_COOKIE)?.value ?? "";
  const refresh = jar.get(REFRESH_COOKIE)?.value ?? "";
  if (access) {
    const user = await userFromAccess(access);
    if (user?.email) return { id: user.id, email: normalizeEmail(user.email) };
  }
  if (!refresh) return null;
  const refreshed = await requireSupabase().auth.refreshSession({ refresh_token: refresh });
  const session = refreshed.data.session;
  if (!session?.access_token || !session.refresh_token || !session.user.email) return null;
  await setSessionCookies(session.access_token, session.refresh_token);
  return { id: session.user.id, email: normalizeEmail(session.user.email) };
}

export async function linkPerson(userId: string, email: string): Promise<Person> {
  const person = await upsertPerson({ email, role: "guest" });
  const { error } = await requireSupabase()
    .from("people")
    .update({ auth_user_id: userId, updated_at: new Date().toISOString() })
    .eq("id", person.id);
  if (error) throw new Error(error.message);
  return (await getPerson(person.id)) ?? person;
}

export async function emailIsAdmin(email: string): Promise<boolean> {
  const { data, error } = await requireSupabase()
    .from("admins")
    .select("email")
    .eq("email", normalizeEmail(email))
    .maybeSingle();
  if (error) return false;
  return Boolean(data?.email);
}

export async function getSignedIn(): Promise<SignedIn | null> {
  const user = await readSessionUser();
  if (!user) return null;
  const person = await linkPerson(user.id, user.email);
  const isAdmin = await emailIsAdmin(user.email);
  const isHost = person.roles.includes("host");
  return { userId: user.id, email: user.email, person, isAdmin, isHost };
}

export function firstName(name: string, email: string): string {
  const first = name.trim().split(/\s+/)[0] ?? "";
  return first || email;
}
