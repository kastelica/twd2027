import { NextResponse } from "next/server";
import { getNight } from "@/lib/queries";
import { addWalkIn, listNightRoster, setRsvpStatus, type RsvpStatus } from "@/lib/rsvp-lifecycle";

export const dynamic = "force-dynamic";

const STATUSES = new Set(["going", "waitlist", "canceled", "attended", "no_show"]);

export async function POST(request: Request) {
  const body = (await request.json()) as Record<string, unknown>;
  const nightId = String(body.nightId ?? "");
  const hostKey = String(body.hostKey ?? "");
  const night = nightId ? await getNight(nightId) : null;
  if (!night || night.host_key !== hostKey) {
    return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  }
  try {
    if (body.action === "walkin") {
      await addWalkIn(night.id, String(body.name ?? "").trim(), String(body.email ?? "").trim());
    } else if (body.action === "status") {
      const status = String(body.status ?? "");
      if (!STATUSES.has(status)) {
        return NextResponse.json({ error: "Unknown status." }, { status: 400 });
      }
      await setRsvpStatus(night.id, String(body.personId ?? ""), status as RsvpStatus);
    } else {
      return NextResponse.json({ error: "Unknown action." }, { status: 400 });
    }
    return NextResponse.json({ ok: true, guests: await listNightRoster(night.id) });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save that.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
