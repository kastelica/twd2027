import { NextResponse } from "next/server";
import { isEmail, normalizeEmail } from "@/lib/ids";
import { addContactMessage } from "@/lib/queries";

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
  const message = String(body.message ?? "").trim();
  if (!name || !isEmail(email) || !message) {
    return NextResponse.json({ error: "Name, email, and a message are required." }, { status: 400 });
  }
  try {
    await addContactMessage({ name, email, message });
    return NextResponse.json({ ok: true });
  } catch (error) {
    void error;
    return NextResponse.json(
      { error: "This form cannot save right now. Please try again in a moment." },
      { status: 500 },
    );
  }
}
