import { NextResponse } from "next/server";
import { upsertPerson } from "@/lib/queries";
import { cancelRsvp } from "@/lib/rsvp-lifecycle";
import { getSignedIn } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const signedIn = await getSignedIn();
  if (!signedIn) return NextResponse.json({ signedIn: false });
  return NextResponse.json({
    signedIn: true,
    name: signedIn.person.name,
    email: signedIn.email,
    firstName: signedIn.person.name.trim().split(/\s+/)[0] || "My account",
  });
}

export async function POST(request: Request) {
  const signedIn = await getSignedIn();
  if (!signedIn) return NextResponse.json({ error: "Log in first." }, { status: 401 });
  const body = (await request.json()) as { action?: string; name?: string; nightId?: string };
  if (body.action === "name") {
    const name = String(body.name ?? "").trim();
    if (!name) return NextResponse.json({ error: "Enter your name." }, { status: 400 });
    await upsertPerson({ email: signedIn.email, name });
    return NextResponse.json({ ok: true });
  }
  if (body.action === "cancel") {
    const nightId = String(body.nightId ?? "");
    if (!nightId) return NextResponse.json({ error: "Session is required." }, { status: 400 });
    await cancelRsvp(nightId, signedIn.person.id);
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}
