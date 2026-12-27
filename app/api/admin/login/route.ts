import { NextResponse } from "next/server";
import { ADMIN_COOKIE, adminConfigured, adminToken, passwordMatches } from "@/lib/auth";

export async function POST(request: Request) {
  if (!(await adminConfigured())) {
    return NextResponse.json(
      { error: "Admin sign-in is not set up yet." },
      { status: 503 },
    );
  }
  const body = (await request.json()) as { password?: string };
  if (!(await passwordMatches(String(body.password ?? "")))) {
    return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  }
  const response = NextResponse.json({ ok: true });
  const forwarded = request.headers.get("x-forwarded-proto");
  const secure = forwarded === "https" || new URL(request.url).protocol === "https:";
  response.cookies.set(ADMIN_COOKIE, await adminToken(), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure,
  });
  return response;
}
