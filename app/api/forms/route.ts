import { NextResponse } from "next/server";
import { isEmail, normalizeEmail } from "@/lib/ids";
import { formatNightDate, formatNightTime } from "@/lib/format";
import { getHostByPersonId } from "@/lib/host-public";
import { getNight, saveForm, upsertHost, upsertPerson } from "@/lib/queries";
import { icsUrl, mapUrl, submitRsvp } from "@/lib/rsvp-lifecycle";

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
        return NextResponse.json({ error: "Name and session are required." }, { status: 400 });
      }
      const payAtDoor = body.payAtDoor === true || body.payAtDoor === "on" || body.payAtDoor === "true";
      const showUp = body.showUp === true || body.showUp === "on" || body.showUp === "true";
      const emailUpdates =
        body.emailUpdates === true || body.emailUpdates === "on" || body.emailUpdates === "true";
      if (!payAtDoor) {
        return NextResponse.json(
          { error: "Please confirm you will pay at the door, or use a free member session." },
          { status: 400 },
        );
      }
      if (!showUp) {
        return NextResponse.json(
          { error: "Please confirm you will do your best to show up, and let us know if plans change." },
          { status: 400 },
        );
      }
      const night = await getNight(nightId);
      if (!night || night.is_trial) {
        return NextResponse.json({ error: "That session was not found." }, { status: 404 });
      }
      const result = await submitRsvp({
        nightId: night.id,
        name,
        email,
        payAtDoor,
        showUp,
        emailUpdates,
      });
      const person = await upsertPerson({ name, email, city: night.city, role: "guest" });
      await saveForm({
        kind: "rsvp",
        personId: person.id,
        payload: {
          name,
          email,
          nightId,
          payAtDoor: payAtDoor ? "yes" : "no",
          showUp: showUp ? "yes" : "no",
          emailUpdates: emailUpdates ? "yes" : "no",
        },
      });
      const message =
        result.status === "waitlist"
          ? "This session is full."
          : result.memberFree
            ? "This session is one of your 2 free member sessions this month."
            : result.paidNight
              ? "You have used both free member sessions this month. This one is a regular $10 session."
              : result.resent
                ? "You are already on the list. We sent the confirmation again."
                : "";
      return NextResponse.json({
        ok: true,
        status: result.status,
        memberFree: result.memberFree,
        paidNight: result.paidNight,
        ticketUrl: result.ticketUrl,
        cancelUrl: result.cancelUrl,
        icsUrl: icsUrl(night),
        mapUrl: mapUrl(night),
        date: formatNightDate(night.starts_at, night.city),
        time: formatNightTime(night.starts_at, night.city),
        venue: night.venue_name
          ? `${night.venue_name}${night.venue_tbc ? " (venue to be confirmed)" : ""}`
          : night.city,
        title: night.title,
        videoUrl: night.youtube_url ?? "",
        hostName: (await getHostByPersonId(night.host_person_id))?.display_name ?? "",
        message,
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
