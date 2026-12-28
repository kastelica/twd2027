import { requireSupabase } from "./db";
import { normalizeEmail } from "./ids";
import { getNight } from "./queries";
import { listPersonRsvps } from "./rsvp-lifecycle";
import type { SignedIn } from "./session";

export async function memberStatus(email: string): Promise<{
  member: boolean;
  plan: string;
  freeLeft: number;
}> {
  const normalized = normalizeEmail(email);
  const members = await requireSupabase()
    .from("members")
    .select("plan, status")
    .eq("email", normalized)
    .eq("status", "active")
    .maybeSingle();
  if (members.error || !members.data) return { member: false, plan: "", freeLeft: 0 };
  const used = await requireSupabase()
    .from("rsvps")
    .select("created_at")
    .eq("email", normalized)
    .eq("member_free", true)
    .in("status", ["going", "attended", "no_show"]);
  const count = used.data?.length ?? 0;
  return {
    member: true,
    plan: String(members.data.plan ?? ""),
    freeLeft: Math.max(0, 2 - count),
  };
}

export async function accountNights(personId: string) {
  const rows = await listPersonRsvps(personId);
  const now = Date.now();
  const upcoming = rows.filter((row) => row.starts_at && new Date(row.starts_at).getTime() >= now - 6 * 60 * 60 * 1000 && row.status !== "canceled");
  const past = rows.filter((row) => !upcoming.includes(row));
  return { upcoming, past };
}

export async function hostNights(personId: string) {
  const { data, error } = await requireSupabase()
    .from("nights")
    .select("id, slug, title, starts_at, host_key, city")
    .eq("host_person_id", personId)
    .gte("starts_at", new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString())
    .order("starts_at");
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({
    id: String(row.id),
    slug: String(row.slug ?? row.id),
    title: String(row.title ?? ""),
    starts_at: String(row.starts_at ?? ""),
    host_key: String(row.host_key ?? ""),
    city: String(row.city ?? ""),
  }));
}

export async function loadAccount(signedIn: SignedIn) {
  const [nights, membership, hosting] = await Promise.all([
    accountNights(signedIn.person.id),
    memberStatus(signedIn.email),
    signedIn.isHost ? hostNights(signedIn.person.id) : Promise.resolve([]),
  ]);
  return { nights, membership, hosting };
}

export async function nightTitle(nightId: string): Promise<string> {
  const night = await getNight(nightId);
  return night?.title ?? "Session";
}
