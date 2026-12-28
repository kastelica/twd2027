import { NextResponse } from "next/server";
import { requireSupabase } from "@/lib/db";
import { isEmail, normalizeEmail } from "@/lib/ids";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json()) as { email?: string };
  const email = normalizeEmail(String(body.email ?? ""));
  if (!isEmail(email)) {
    return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  }
  const origin = new URL(request.url).origin;
  const { error } = await requireSupabase().auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true,
      emailRedirectTo: `${origin}/auth/callback`,
    },
  });
  if (error) {
    const message = error.message.toLowerCase();
    if (message.includes("seconds") || message.includes("rate")) {
      return NextResponse.json({ error: "Wait a minute, then ask for another code." }, { status: 429 });
    }
    console.error(`twd login start: ${error.message}`);
    return NextResponse.json({ error: "Could not send a code. Try again in a moment." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
