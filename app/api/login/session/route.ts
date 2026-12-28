import { NextResponse } from "next/server";
import { requireSupabase } from "@/lib/db";
import { normalizeEmail } from "@/lib/ids";
import { linkPerson, setSessionCookies } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json()) as { access_token?: string; refresh_token?: string };
  const access = String(body.access_token ?? "");
  const refresh = String(body.refresh_token ?? "");
  if (!access || !refresh) {
    return NextResponse.json({ error: "That sign-in link did not work." }, { status: 400 });
  }
  const { data, error } = await requireSupabase().auth.getUser(access);
  if (error || !data.user?.email) {
    return NextResponse.json({ error: "That sign-in link did not work." }, { status: 401 });
  }
  await setSessionCookies(access, refresh);
  await linkPerson(data.user.id, normalizeEmail(data.user.email));
  return NextResponse.json({ ok: true });
}
