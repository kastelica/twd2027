import { NextResponse } from "next/server";
import { saveHostRating } from "@/lib/host-public";
import { getNight } from "@/lib/queries";
import { getSignedIn } from "@/lib/session";
import { requireSupabase } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const signedIn = await getSignedIn();
  if (!signedIn) return NextResponse.json({ error: "Log in to rate the host." }, { status: 401 });
  const body = (await request.json()) as { nightId?: string; rating?: number; comment?: string };
  const night = body.nightId ? await getNight(body.nightId) : null;
  const rating = Number(body.rating);
  if (!night?.host_person_id || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "Choose a rating from 1 to 5." }, { status: 400 });
  }
  const rsvp = await requireSupabase()
    .from("rsvps")
    .select("status")
    .eq("night_id", night.id)
    .eq("person_id", signedIn.person.id)
    .maybeSingle();
  if (rsvp.data?.status !== "attended") {
    return NextResponse.json({ error: "Ratings are for sessions you attended." }, { status: 400 });
  }
  try {
    await saveHostRating({
      nightId: night.id,
      hostPersonId: night.host_person_id,
      email: signedIn.email,
      rating,
      comment: String(body.comment ?? "").trim(),
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save that.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
