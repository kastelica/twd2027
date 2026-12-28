import { NextResponse } from "next/server";
import { requestIsAdmin } from "@/lib/auth";
import { addNightRecap, getNight } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Send a valid form." }, { status: 400 });
  }

  const nightId = String(body.nightId ?? "").trim();
  const hostKey = String(body.hostKey ?? "").trim();
  const headcount = Number(body.headcount);
  const howItWent = String(body.howItWent ?? "").trim();
  const anythingToFix = String(body.anythingToFix ?? "").trim();

  const night = nightId ? await getNight(nightId) : null;
  if (!night) {
    return NextResponse.json({ error: "That session was not found." }, { status: 404 });
  }
  const allowed = (await requestIsAdmin(request)) || night.host_key === hostKey;
  if (!allowed) {
    return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  }
  if (!Number.isInteger(headcount) || headcount < 0 || !howItWent) {
    return NextResponse.json(
      { error: "Headcount and how the session went are required." },
      { status: 400 },
    );
  }

  try {
    await addNightRecap({
      nightId: night.id,
      headcount,
      howItWent,
      anythingToFix,
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    void error;
    return NextResponse.json(
      { error: "This form cannot save right now. Please try again in a moment." },
      { status: 500 },
    );
  }
}
