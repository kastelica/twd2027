import { NextResponse } from "next/server";
import { isEmail, normalizeEmail } from "@/lib/ids";
import {
  addRole,
  getNight,
  rsvpForMember,
  saveForm,
  upsertHost,
  upsertPerson,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Send a valid form." }, { status: 400 });
  }

  const kind = String(body.kind ?? "");
  const email = normalizeEmail(String(body.email ?? ""));
  const name = String(body.name ?? "").trim();
  const city = String(body.city ?? "").trim();
  const words = String(body.words ?? "").trim();
  const nightId = String(body.nightId ?? "").trim();

  if (!isEmail(email)) {
    return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  }

  try {
    if (kind === "email_signup") {
      const person = await upsertPerson({ email, role: "member" });
      await saveForm({ kind, personId: person.id, payload: { email } });
      return NextResponse.json({ ok: true });
    }

    if (kind === "membership_interest") {
      if (!name) return NextResponse.json({ error: "Enter your name." }, { status: 400 });
      const person = await upsertPerson({ name, email, city, role: "member" });
      await saveForm({
        kind,
        personId: person.id,
        payload: { name, email, city },
      });
      return NextResponse.json({ ok: true });
    }

    if (kind === "host_interest") {
      if (!name || !city || !words) {
        return NextResponse.json(
          { error: "Name, city, and a few words are required." },
          { status: 400 },
        );
      }
      const person = await upsertPerson({
        name,
        email,
        city,
        role: "host_applicant",
      });
      await upsertHost({
        personId: person.id,
        status: "applied",
        notes: words,
      });
      await saveForm({
        kind,
        personId: person.id,
        payload: { name, email, city, words },
      });
      return NextResponse.json({ ok: true });
    }

    if (kind === "rsvp") {
      if (!name || !nightId) {
        return NextResponse.json({ error: "Name and night are required." }, { status: 400 });
      }
      const night = await getNight(nightId);
      if (!night || night.is_trial) {
        return NextResponse.json({ error: "That night was not found." }, { status: 404 });
      }
      const person = await upsertPerson({ name, email, city: night.city, role: "guest" });
      await addRole(person.id, "guest");
      const membership = await rsvpForMember({
        nightId: night.id,
        personId: person.id,
        email,
      });
      await saveForm({
        kind: "rsvp",
        personId: person.id,
        payload: { name, email, nightId },
      });
      return NextResponse.json({
        ok: true,
        memberFree: membership.memberFree,
        paidNight: membership.paidNight,
        ticketUrl: membership.ticketUrl || night.ticket_url,
        message: membership.memberFree
          ? "This night is one of your 2 free member nights this month."
          : membership.paidNight
            ? "You have used both free member nights this month. This one is a regular $10 night."
            : "You are on the list.",
      });
    }

    return NextResponse.json({ error: "Unknown form." }, { status: 400 });
  } catch (error) {
    const message =
      error instanceof Error && error.message.startsWith("Enter ")
        ? error.message
        : "This form cannot save right now. Please try again in a moment.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
