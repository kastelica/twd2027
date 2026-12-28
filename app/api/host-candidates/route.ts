import { NextResponse } from "next/server";
import { isEmail, normalizeEmail } from "@/lib/ids";
import { saveHostCandidate } from "@/lib/host-public";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json()) as Record<string, unknown>;
  const name = String(body.name ?? "").trim();
  const email = normalizeEmail(String(body.email ?? ""));
  const phone = String(body.phone ?? "").trim();
  const neighborhood = String(body.neighborhood ?? "").trim();
  const why = String(body.why ?? "").trim();
  if (!name || !isEmail(email) || !phone || !neighborhood || !why) {
    return NextResponse.json({ error: "Name, email, phone, neighborhood, and a short note are required." }, { status: 400 });
  }
  try {
    await saveHostCandidate({
      name,
      email,
      phone,
      neighborhood,
      thu: body.thu === "yes",
      sun: body.sun === "yes",
      why,
      groupLink: String(body.groupLink ?? "").trim(),
      videoLink: String(body.videoLink ?? "").trim(),
      heard: String(body.heard ?? "").trim(),
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save that.";
    console.error(`twd host candidate: ${message}`);
    return NextResponse.json({ error: "This form cannot save right now. Please try again in a moment." }, { status: 500 });
  }
}
