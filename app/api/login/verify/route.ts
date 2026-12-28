import { NextResponse } from "next/server";
import { requireSupabase } from "@/lib/db";
import { isEmail, normalizeEmail } from "@/lib/ids";
import { linkPerson, setSessionCookies } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json()) as { email?: string; code?: string };
  const email = normalizeEmail(String(body.email ?? ""));
  const code = String(body.code ?? "").trim();
  if (!isEmail(email)) {
    return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  }
  if (!/^\d{6}$/.test(code)) {
    return NextResponse.json({ error: "Enter the 6-digit code." }, { status: 400 });
  }
  const { data, error } = await requireSupabase().auth.verifyOtp({
    email,
    token: code,
    type: "email",
  });
  if (error || !data.session?.access_token || !data.session.refresh_token || !data.user) {
    return NextResponse.json({ error: "That code is wrong or expired. Ask for a new one." }, { status: 401 });
  }
  await setSessionCookies(data.session.access_token, data.session.refresh_token);
  await linkPerson(data.user.id, email);
  return NextResponse.json({ ok: true });
}
