import { NextResponse } from "next/server";
import { requireSupabase } from "@/lib/db";
import { normalizeEmail } from "@/lib/ids";
import { linkPerson, setSessionCookies } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json()) as { access_token?: string; refresh_token?: string; code?: string };
  let access = String(body.access_token ?? "");
  let refresh = String(body.refresh_token ?? "");
  const code = String(body.code ?? "");
  if ((!access || !refresh) && code) {
    const exchanged = await requireSupabase().auth.exchangeCodeForSession(code);
    access = exchanged.data.session?.access_token ?? "";
    refresh = exchanged.data.session?.refresh_token ?? "";
  }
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
