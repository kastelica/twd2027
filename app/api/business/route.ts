import { NextResponse } from "next/server";
import { isEmail, normalizeEmail } from "@/lib/ids";
import { addBusinessLead } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Send a valid form." }, { status: 400 });
  }
  const name = String(body.name ?? "").trim();
  const email = normalizeEmail(String(body.email ?? ""));
  const company = String(body.company ?? "").trim();
  const city = String(body.city ?? "").trim();
  const notes = String(body.notes ?? "").trim();
  if (!name || !isEmail(email) || !company || !notes) {
    return NextResponse.json(
      { error: "Name, email, company, and what you need are required." },
      { status: 400 },
    );
  }
  try {
    await addBusinessLead({ name, email, company, city, notes });
    return NextResponse.json({ ok: true });
  } catch (error) {
    void error;
    return NextResponse.json(
      { error: "This form cannot save right now. Please try again in a moment." },
      { status: 500 },
    );
  }
}
