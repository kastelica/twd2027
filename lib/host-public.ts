import { requireSupabase } from "./db";
import { newId, normalizeEmail } from "./ids";
import { publicHostSlug } from "./host-slug";
import { sendTwdEmail } from "./mail";

export type PublicHost = {
  person_id: string;
  slug: string;
  name: string;
  display_name: string;
  photo_url: string;
  bio: string;
  why_host: string;
  favorite_topic: string;
  neighborhood: string;
  intro_video_url: string;
  venmo: string;
  cash_app: string;
  paypal: string;
  nights_hosted: number;
  rating_avg: number | null;
  rating_count: number;
};

export function hostDisplayName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Host";
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
}

function throwIf(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

async function ratingSummary(personId: string): Promise<{ avg: number | null; count: number }> {
  const { data, error } = await requireSupabase()
    .from("host_ratings")
    .select("rating")
    .eq("host_person_id", personId);
  throwIf(error);
  const ratings = (data ?? []).map((row) => Number(row.rating));
  if (ratings.length < 5) return { avg: null, count: ratings.length };
  const avg = ratings.reduce((sum, value) => sum + value, 0) / ratings.length;
  return { avg: Math.round(avg * 10) / 10, count: ratings.length };
}

async function nightsHosted(personId: string): Promise<number> {
  const { count, error } = await requireSupabase()
    .from("nights")
    .select("id", { count: "exact", head: true })
    .eq("host_person_id", personId)
    .lt("starts_at", new Date().toISOString());
  throwIf(error);
  return count ?? 0;
}

function fromRow(row: Record<string, unknown>, name: string, rating: { avg: number | null; count: number }, hosted: number): PublicHost {
  const slug = publicHostSlug(String(row.slug ?? ""), name, String(row.person_id));
  return {
    person_id: String(row.person_id),
    slug,
    name,
    display_name: hostDisplayName(name),
    photo_url: String(row.photo_url ?? ""),
    bio: String(row.bio ?? ""),
    why_host: String(row.why_host ?? ""),
    favorite_topic: String(row.favorite_topic ?? ""),
    neighborhood: String(row.neighborhood ?? ""),
    intro_video_url: String(row.intro_video_url ?? ""),
    venmo: String(row.venmo ?? ""),
    cash_app: String(row.cash_app ?? ""),
    paypal: String(row.paypal ?? ""),
    nights_hosted: hosted,
    rating_avg: rating.avg,
    rating_count: rating.count,
  };
}

export async function getHostByPersonId(personId: string | null | undefined): Promise<PublicHost | null> {
  if (!personId) return null;
  const { data, error } = await requireSupabase()
    .from("hosts")
    .select("*, people!hosts_person_id_fkey ( name )")
    .eq("person_id", personId)
    .maybeSingle();
  throwIf(error);
  if (!data) return null;
  const person = Array.isArray(data.people) ? data.people[0] : data.people;
  const name = String(person?.name ?? "");
  const [rating, hosted] = await Promise.all([ratingSummary(personId), nightsHosted(personId)]);
  return fromRow(data as Record<string, unknown>, name, rating, hosted);
}

export async function getHostBySlug(slug: string): Promise<PublicHost | null> {
  const wanted = slug.trim();
  if (!wanted) return null;
  const exact = await requireSupabase()
    .from("hosts")
    .select("person_id")
    .eq("slug", wanted)
    .maybeSingle();
  throwIf(exact.error);
  if (exact.data) return getHostByPersonId(String(exact.data.person_id));

  const { data, error } = await requireSupabase()
    .from("hosts")
    .select("person_id, slug, people!hosts_person_id_fkey ( name )");
  throwIf(error);
  const match = (data ?? []).find((row) => {
    const person = Array.isArray(row.people) ? row.people[0] : row.people;
    const name = String(person?.name ?? "");
    return publicHostSlug(String(row.slug ?? ""), name, String(row.person_id)) === wanted;
  });
  if (!match) return null;
  return getHostByPersonId(String(match.person_id));
}

export async function listPublicHosts(): Promise<PublicHost[]> {
  const { data, error } = await requireSupabase()
    .from("hosts")
    .select("person_id")
    .eq("status", "active");
  throwIf(error);
  const hosts = await Promise.all((data ?? []).map((row) => getHostByPersonId(String(row.person_id))));
  return hosts.filter((host): host is PublicHost => Boolean(host?.slug));
}

export async function hostUpcomingNights(personId: string) {
  const { data, error } = await requireSupabase()
    .from("nights")
    .select("id, slug, title, starts_at, city, host_key")
    .eq("host_person_id", personId)
    .eq("is_trial", false)
    .gte("starts_at", new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString())
    .order("starts_at");
  throwIf(error);
  return data ?? [];
}

export async function hostPastTopics(personId: string) {
  const { data, error } = await requireSupabase()
    .from("nights")
    .select("id, slug, title, starts_at")
    .eq("host_person_id", personId)
    .lt("starts_at", new Date().toISOString())
    .order("starts_at", { ascending: false })
    .limit(8);
  throwIf(error);
  return data ?? [];
}

export async function saveHostCandidate(input: {
  name: string;
  email: string;
  phone: string;
  neighborhood: string;
  thu: boolean;
  sun: boolean;
  why: string;
  groupLink: string;
  videoLink: string;
  heard: string;
}): Promise<void> {
  const { error } = await requireSupabase().from("host_candidates").insert({
    id: newId(),
    name: input.name,
    email: normalizeEmail(input.email),
    phone: input.phone,
    neighborhood: input.neighborhood,
    thu_evenings: input.thu,
    sun_afternoons: input.sun,
    why_host: input.why,
    group_link: input.groupLink,
    video_link: input.videoLink,
    heard_about: input.heard,
  });
  throwIf(error);
  await sendTwdEmail({
    to: "howdy@thinkingwhiledrinking.org",
    subject: `Host candidate: ${input.name}`,
    text: `${input.name}\n${input.email}\n${input.phone}\n${input.neighborhood}\n${input.why}`,
  });
}

export async function saveHostRating(input: {
  nightId: string;
  hostPersonId: string;
  email: string;
  rating: number;
  comment: string;
}): Promise<void> {
  const email = normalizeEmail(input.email);
  if (!email) throw new Error("Enter your email to rate the host.");
  const existing = await requireSupabase()
    .from("host_ratings")
    .select("id")
    .eq("night_id", input.nightId)
    .eq("email", email)
    .maybeSingle();
  throwIf(existing.error);
  if (existing.data) throw new Error("You already rated this host for that session.");
  const { error } = await requireSupabase().from("host_ratings").insert({
    id: newId(),
    night_id: input.nightId,
    host_person_id: input.hostPersonId,
    email,
    rating: input.rating,
    comment: input.comment.slice(0, 500),
  });
  throwIf(error);
}

export async function nightsTogether(guestPersonId: string, hostPersonId: string): Promise<number> {
  const { data, error } = await requireSupabase()
    .from("rsvps")
    .select("night_id, status, nights!rsvps_night_id_fkey ( host_person_id )")
    .eq("person_id", guestPersonId)
    .eq("status", "attended");
  throwIf(error);
  return (data ?? []).filter((row) => {
    const night = Array.isArray(row.nights) ? row.nights[0] : row.nights;
    return night?.host_person_id === hostPersonId;
  }).length;
}

export async function hostDashboard(personId: string) {
  const host = await getHostByPersonId(personId);
  const upcoming = await hostUpcomingNights(personId);
  const start = new Date();
  start.setUTCDate(1);
  start.setUTCHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setUTCMonth(end.getUTCMonth() + 1);
  const month = await requireSupabase()
    .from("nights")
    .select("id, slug, title, starts_at, host_key")
    .eq("host_person_id", personId)
    .gte("starts_at", start.toISOString())
    .lt("starts_at", end.toISOString())
    .order("starts_at");
  throwIf(month.error);
  const monthNights = month.data ?? [];
  let ticketEstimate = 0;
  for (const night of monthNights) {
    const going = await requireSupabase()
      .from("rsvps")
      .select("id", { count: "exact", head: true })
      .eq("night_id", night.id)
      .in("status", ["going", "attended"]);
    ticketEstimate += (going.count ?? 0) * 10;
  }
  const tips = await requireSupabase()
    .from("tip_clicks")
    .select("id", { count: "exact", head: true })
    .eq("host_person_id", personId);
  const comments = await requireSupabase()
    .from("host_ratings")
    .select("comment, rating, created_at")
    .eq("host_person_id", personId)
    .neq("comment", "")
    .order("created_at", { ascending: false })
    .limit(8);
  return {
    host,
    upcoming,
    monthCount: monthNights.length,
    payEstimate: monthNights.length * 50 + Math.round(ticketEstimate * 0.2),
    tipTaps: tips.count ?? 0,
    comments: comments.data ?? [],
  };
}

export function tipUrl(method: "venmo" | "cash_app" | "paypal", handle: string, amount: number, note: string): string {
  const clean = handle.replace(/^[@$]/, "");
  if (method === "venmo") {
    return `https://venmo.com/${encodeURIComponent(clean)}?txn=pay&amount=${amount}&note=${encodeURIComponent(note)}`;
  }
  if (method === "cash_app") {
    return `https://cash.app/$${encodeURIComponent(clean)}/${amount}`;
  }
  return `https://www.paypal.com/paypalme/${encodeURIComponent(clean)}/${amount}`;
}
