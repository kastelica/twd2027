import { friendlyWriteError, logDbError, requireSupabase, usingSupabase } from "./db";
import { isEmail, newGuestCode, newHostKey, newId, normalizeEmail } from "./ids";
import { getHostByPersonId } from "./host-public";
import { isUuid, nightSlug, topicSlug } from "./slugs";
import type {
  ApplicationStatus,
  Host,
  HostApplication,
  HostStatus,
  LiveSlide,
  Night,
  NightRecord,
  NightRecap,
  Person,
  PersonRole,
  PollResult,
  Topic,
  TopicItem,
  Venue,
} from "./types";
import { PERSON_ROLES } from "./types";

export type SurveyResponse = {
  id: string;
  night_id: string;
  conversation: string;
  topic_landed: string;
  come_again: string;
  note: string;
  email: string;
  created_at: string;
};

type Row = Record<string, unknown>;

const NIGHT_SELECT = `
  *,
  venue:venues!nights_venue_id_fkey ( name ),
  host:people!nights_host_person_id_fkey ( name ),
  topic:topics!nights_topic_id_fkey ( title, video_url, youtube_url, video_title, channel_name, duration, video_placeholder, concept, proposed, host_tips ),
  rsvps!rsvps_night_id_fkey ( count )
`;

function iso(value: unknown): string {
  if (!value) return "";
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

function one<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function countOf(value: unknown): number {
  const row = one(value as { count?: number } | { count?: number }[] | null);
  return Number(row?.count ?? 0);
}

function throwIf(error: { message: string } | null): void {
  if (error) throw new Error(error.message);
}

function upcomingCutoffIso(): string {
  return new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString();
}

function losAngelesMonthStartIso(): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Los_Angeles",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(new Date())
      .map((part) => [part.type, part.value]),
  );
  const year = Number(parts.year);
  const month = Number(parts.month);
  let utc = Date.UTC(year, month - 1, 1, 8, 0, 0);
  for (let i = 0; i < 4; i += 1) {
    const local = Object.fromEntries(
      new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Los_Angeles",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23",
      })
        .formatToParts(new Date(utc))
        .map((part) => [part.type, part.value]),
    );
    const asUtc = Date.UTC(
      Number(local.year),
      Number(local.month) - 1,
      Number(local.day),
      Number(local.hour),
      Number(local.minute),
      Number(local.second),
    );
    const wanted = Date.UTC(year, month - 1, 1, 0, 0, 0);
    utc += wanted - asUtc;
  }
  return new Date(utc).toISOString();
}

async function read<T>(scope: string, fallback: T, query: () => Promise<T>): Promise<T> {
  if (!usingSupabase()) return fallback;
  try {
    return await query();
  } catch (error) {
    logDbError(scope, error);
    throw error;
  }
}

async function write<T>(scope: string, query: () => Promise<T>): Promise<T> {
  if (!usingSupabase()) throw friendlyWriteError();
  try {
    return await query();
  } catch (error) {
    logDbError(scope, error);
    if (error instanceof Error && error.message.startsWith("Enter ")) throw error;
    throw friendlyWriteError();
  }
}

function nightFromRow(row: Row): Night {
  const venue = one(row.venue as Row | Row[] | null);
  const host = one(row.host as Row | Row[] | null);
  const topic = one(row.topic as Row | Row[] | null);
  return {
    id: String(row.id),
    slug: String(row.slug ?? "") || nightSlug({
      city: String(row.city),
      starts_at: iso(row.starts_at),
      title: String(row.title ?? ""),
    }),
    city: String(row.city),
    venue_id: (row.venue_id as string | null) ?? null,
    host_person_id: (row.host_person_id as string | null) ?? null,
    deck_id: null,
    topic_id: (row.topic_id as string | null) ?? null,
    starts_at: iso(row.starts_at),
    title: String(row.title ?? ""),
    attendance_count: (row.attendance_count as number | null) ?? null,
    notes: String(row.notes ?? ""),
    is_example: Boolean(row.is_example),
    is_trial: Boolean(row.is_trial),
    venue_tbc: Boolean(row.venue_tbc),
    guest_code: String(row.guest_code),
    host_key: String(row.host_key),
    ticket_url: String(row.ticket_url ?? ""),
    capacity: Number(row.capacity ?? 25) || 25,
    venue_name: venue ? String(venue.name ?? "") || null : null,
    host_name: host ? String(host.name ?? "") || null : null,
    topic_title: topic ? String(topic.title ?? "") || null : null,
    video_url: topic ? String(topic.video_url ?? "") || null : null,
    youtube_url: topic ? String(topic.youtube_url ?? "") || null : null,
    video_title: topic ? String(topic.video_title ?? "") || null : null,
    channel_name: topic ? String(topic.channel_name ?? "") || null : null,
    duration: topic ? String(topic.duration ?? "") || null : null,
    video_placeholder: topic ? Boolean(topic.video_placeholder) : null,
    concept: topic ? String(topic.concept ?? "") || null : null,
    topic_proposed: topic ? Boolean(topic.proposed) : null,
    topic_host_tips: topic ? String(topic.host_tips ?? "") || null : null,
    rsvp_count: countOf(row.rsvps),
  };
}

async function loadNights(filters: {
  city?: string;
  upcoming?: boolean;
  hideTrials?: boolean;
  id?: string;
  slug?: string;
  guestCode?: string;
  order?: "asc" | "desc";
}): Promise<Night[]> {
  let query = requireSupabase().from("nights").select(NIGHT_SELECT);
  if (filters.id) query = query.eq("id", filters.id);
  if (filters.slug) query = query.eq("slug", filters.slug);
  if (filters.guestCode) query = query.eq("guest_code", filters.guestCode);
  if (filters.city) query = query.eq("city", filters.city);
  if (filters.hideTrials) query = query.eq("is_trial", false);
  if (filters.upcoming) query = query.gte("starts_at", upcomingCutoffIso());
  query = query.order("starts_at", { ascending: filters.order !== "desc" });
  const { data, error } = await query;
  throwIf(error);
  return ((data ?? []) as Row[]).map(nightFromRow);
}

export async function listUpcomingNights(city?: string): Promise<Night[]> {
  return read("listUpcomingNights", [], () =>
    loadNights({ city, upcoming: true, hideTrials: true, order: "asc" }),
  );
}

export async function listNights(filters: { city?: string; upcoming?: boolean }): Promise<Night[]> {
  return read("listNights", [], () =>
    loadNights({ city: filters.city, upcoming: filters.upcoming, order: "desc" }),
  );
}

export async function getNight(idOrSlug: string): Promise<Night | null> {
  return read("getNight", null, async () => {
    if (isUuid(idOrSlug)) {
      const byId = await loadNights({ id: idOrSlug });
      if (byId[0]) return byId[0];
    }
    const bySlug = await loadNights({ slug: idOrSlug });
    return bySlug[0] ?? null;
  });
}

const DEMO_GUEST_PATH = "putoff";
const DEMO_NIGHT_ID = "dddddddd-dddd-4ddd-8ddd-ddddddddddd1";

export async function getNightByCode(code: string): Promise<Night | null> {
  if (code === DEMO_GUEST_PATH) return getNight(DEMO_NIGHT_ID);
  return read("getNightByCode", null, async () => {
    const nights = await loadNights({ guestCode: code });
    return nights[0] ?? null;
  });
}

export async function listCities(): Promise<string[]> {
  return read("listCities", [], async () => {
    const { data, error } = await requireSupabase()
      .from("cities")
      .select("name")
      .order("sort_order")
      .order("name");
    throwIf(error);
    if (data?.length) return data.map((row) => String(row.name));
    const nights = await loadNights({ order: "asc" });
    const cities = [...new Set(nights.filter((night) => !night.is_trial).map((night) => night.city))];
    return cities.sort((a, b) => {
      const rank = (city: string) => (city === "San Diego" ? 0 : city === "Phoenix" ? 1 : 2);
      return rank(a) - rank(b) || a.localeCompare(b);
    });
  });
}

function personFromRow(row: Row, roles: PersonRole[]): Person {
  return {
    id: String(row.id),
    name: String(row.name ?? ""),
    email: String(row.email ?? ""),
    city: String(row.city ?? ""),
    notes: String(row.notes ?? ""),
    member_tier: String(row.member_tier ?? ""),
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
    roles,
  };
}

function rolesFromRow(row: Row): PersonRole[] {
  const nested = row.person_roles;
  const list = Array.isArray(nested) ? nested : nested ? [nested] : [];
  return list
    .map((item) => String((item as Row).role ?? ""))
    .filter((role): role is PersonRole => PERSON_ROLES.includes(role as PersonRole))
    .sort();
}

async function loadPerson(id: string): Promise<Person | null> {
  const { data, error } = await requireSupabase()
    .from("people")
    .select("*, person_roles!person_roles_person_id_fkey ( role )")
    .eq("id", id)
    .maybeSingle();
  throwIf(error);
  if (!data) return null;
  return personFromRow(data as Row, rolesFromRow(data as Row));
}

export async function listPeople(filters: { q?: string; role?: string }): Promise<Person[]> {
  return read("listPeople", [], async () => {
    const { data, error } = await requireSupabase()
      .from("people")
      .select("*, person_roles!person_roles_person_id_fkey ( role )")
      .order("updated_at", { ascending: false });
    throwIf(error);
    const people = ((data ?? []) as Row[]).map((row) => personFromRow(row, rolesFromRow(row)));
    const q = filters.q?.toLowerCase() ?? "";
    return people.filter((person) => {
      if (filters.role && !person.roles.includes(filters.role as PersonRole)) return false;
      if (!q) return true;
      return (
        person.name.toLowerCase().includes(q) ||
        person.email.toLowerCase().includes(q) ||
        person.city.toLowerCase().includes(q)
      );
    });
  });
}

export async function getPerson(id: string): Promise<Person | null> {
  return read("getPerson", null, () => loadPerson(id));
}

async function addRoleInternal(personId: string, role: PersonRole): Promise<void> {
  const { error } = await requireSupabase()
    .from("person_roles")
    .upsert({ person_id: personId, role }, { onConflict: "person_id,role", ignoreDuplicates: true });
  throwIf(error);
}

async function upsertPersonInternal(input: {
  name?: string;
  email: string;
  city?: string;
  role?: PersonRole;
}): Promise<Person> {
  const email = normalizeEmail(input.email);
  if (!isEmail(email)) throw new Error("Enter a valid email.");
  const client = requireSupabase();
  const existing = await client.from("people").select("*").eq("email", email).maybeSingle();
  throwIf(existing.error);
  const id = existing.data ? String(existing.data.id) : newId();
  if (existing.data) {
    const patch: Row = { updated_at: new Date().toISOString() };
    if (input.name?.trim()) patch.name = input.name.trim();
    if (input.city?.trim()) patch.city = input.city.trim();
    const updated = await client.from("people").update(patch).eq("id", id);
    throwIf(updated.error);
  } else {
    const inserted = await client.from("people").insert({
      id,
      name: input.name?.trim() ?? "",
      email,
      city: input.city?.trim() ?? "",
    });
    throwIf(inserted.error);
  }
  if (input.role) await addRoleInternal(id, input.role);
  const person = await loadPerson(id);
  if (!person) throw new Error("Could not save that person.");
  return person;
}

export async function upsertPerson(input: {
  name?: string;
  email: string;
  city?: string;
  role?: PersonRole;
}): Promise<Person> {
  return write("upsertPerson", () => upsertPersonInternal(input));
}

export async function addRole(personId: string, role: PersonRole): Promise<void> {
  return write("addRole", () => addRoleInternal(personId, role));
}

export async function saveForm(input: {
  kind: "email_signup" | "membership_interest" | "host_interest" | "rsvp" | "contact" | "business";
  personId: string;
  payload: Record<string, string>;
}): Promise<void> {
  return write("saveForm", async () => {
    const { error } = await requireSupabase().from("signups").insert({
      id: newId(),
      person_id: input.personId,
      kind: input.kind,
      payload: input.payload,
    });
    throwIf(error);
  });
}

export async function listHosts(status?: string): Promise<Host[]> {
  return read("listHosts", [], async () => {
    let query = requireSupabase()
      .from("hosts")
      .select("person_id, status, regular_night, notes, people!hosts_person_id_fkey ( name, email, city )");
    if (status) query = query.eq("status", status);
    const { data, error } = await query;
    throwIf(error);
    return ((data ?? []) as Row[])
      .map((row) => {
        const person = one(row.people as Row | Row[] | null);
        return {
          person_id: String(row.person_id),
          status: row.status as HostStatus,
          regular_night: String(row.regular_night ?? ""),
          notes: String(row.notes ?? ""),
          name: String(person?.name ?? ""),
          email: String(person?.email ?? ""),
          city: String(person?.city ?? ""),
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  });
}

export async function upsertHost(input: {
  personId: string;
  status: HostStatus;
  regularNight?: string;
  notes?: string;
}): Promise<void> {
  return write("upsertHost", async () => {
    const { error } = await requireSupabase().from("hosts").upsert(
      {
        person_id: input.personId,
        status: input.status,
        regular_night: input.regularNight ?? "",
        notes: input.notes ?? "",
        updated_at: new Date().toISOString(),
      },
      { onConflict: "person_id" },
    );
    throwIf(error);
    await addRoleInternal(input.personId, input.status === "applied" ? "host_applicant" : "host");
  });
}

function venueFromRow(row: Row): Venue {
  return {
    id: String(row.id),
    name: String(row.name),
    city: String(row.city),
    contact_person_id: (row.contact_person_id as string | null) ?? null,
    contact_name: String(row.contact_name ?? ""),
    contact_email: String(row.contact_email ?? ""),
    contact_phone: String(row.contact_phone ?? ""),
    notes: String(row.notes ?? ""),
    quiet_enough: (row.quiet_enough as boolean | null) ?? null,
    has_wifi: (row.has_wifi as boolean | null) ?? null,
    is_example: Boolean(row.is_example),
  };
}

export async function listVenues(city?: string): Promise<Venue[]> {
  return read("listVenues", [], async () => {
    let query = requireSupabase().from("venues").select("*");
    if (city) query = query.eq("city", city).order("name");
    else query = query.order("city").order("name");
    const { data, error } = await query;
    throwIf(error);
    return ((data ?? []) as Row[]).map(venueFromRow);
  });
}

export async function getVenue(id: string): Promise<Venue | null> {
  return read("getVenue", null, async () => {
    const { data, error } = await requireSupabase().from("venues").select("*").eq("id", id).maybeSingle();
    throwIf(error);
    return data ? venueFromRow(data as Row) : null;
  });
}

export async function saveVenueRecord(venue: Venue): Promise<void> {
  return write("saveVenueRecord", async () => {
    const { error } = await requireSupabase().from("venues").upsert(
      {
        id: venue.id,
        name: venue.name,
        city: venue.city,
        contact_person_id: venue.contact_person_id,
        contact_name: venue.contact_name,
        contact_email: venue.contact_email,
        contact_phone: venue.contact_phone,
        notes: venue.notes,
        quiet_enough: venue.quiet_enough,
        has_wifi: venue.has_wifi,
        is_example: venue.is_example,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );
    throwIf(error);
  });
}

export async function deleteVenueRecord(id: string): Promise<void> {
  return write("deleteVenueRecord", async () => {
    const { error } = await requireSupabase().from("venues").delete().eq("id", id);
    throwIf(error);
  });
}

export async function getNightRecord(id: string): Promise<NightRecord | null> {
  return read("getNightRecord", null, async () => {
    const night = await getNight(id);
    if (!night) return null;
    const {
      venue_name,
      host_name,
      topic_title,
      video_url,
      youtube_url,
      video_title,
      channel_name,
      duration,
      video_placeholder,
      concept,
      topic_proposed,
      topic_host_tips,
      rsvp_count,
      ...record
    } = night;
    void venue_name;
    void host_name;
    void topic_title;
    void video_url;
    void youtube_url;
    void video_title;
    void channel_name;
    void duration;
    void video_placeholder;
    void concept;
    void topic_proposed;
    void topic_host_tips;
    void rsvp_count;
    return record;
  });
}

export function blankNightRecord(id: string): NightRecord {
  return {
    id,
    slug: "",
    city: "San Diego",
    venue_id: null,
    host_person_id: null,
    deck_id: null,
    topic_id: null,
    starts_at: new Date().toISOString(),
    title: "",
    attendance_count: null,
    notes: "",
    is_example: false,
    is_trial: false,
    venue_tbc: true,
    guest_code: newGuestCode(),
    host_key: newHostKey(),
    ticket_url: "",
    capacity: 25,
  };
}

async function uniqueNightSlug(night: NightRecord): Promise<string> {
  const base = night.slug.trim() || nightSlug(night);
  const existing = await requireSupabase().from("nights").select("id, slug");
  throwIf(existing.error);
  const taken = new Set(
    (existing.data ?? [])
      .filter((row) => String(row.id) !== night.id)
      .map((row) => String(row.slug ?? "")),
  );
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

async function uniqueTopicSlug(topic: Topic): Promise<string> {
  const base = topic.slug.trim() || topicSlug(topic.title);
  const existing = await requireSupabase().from("topics").select("id, slug");
  throwIf(existing.error);
  const taken = new Set(
    (existing.data ?? [])
      .filter((row) => String(row.id) !== topic.id)
      .map((row) => String(row.slug ?? "")),
  );
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

export async function setNightHost(nightId: string, hostPersonId: string | null): Promise<{ slug: string } | null> {
  return write("setNightHost", async () => {
    const { data, error } = await requireSupabase()
      .from("nights")
      .update({ host_person_id: hostPersonId, updated_at: new Date().toISOString() })
      .eq("id", nightId)
      .select("id, slug, host_person_id")
      .maybeSingle();
    throwIf(error);
    if (!data) return null;
    const saved = (data.host_person_id as string | null) ?? null;
    if (saved !== hostPersonId) return null;
    return { slug: String(data.slug ?? "") };
  });
}

export async function saveNightRecord(night: NightRecord): Promise<void> {
  return write("saveNightRecord", async () => {
    const client = requireSupabase();
    const slug = await uniqueNightSlug({
      ...night,
      slug: night.slug.trim() || nightSlug(night),
    });
    const { error } = await client.from("nights").upsert(
      {
        id: night.id,
        slug,
        city: night.city,
        venue_id: night.venue_id,
        host_person_id: night.host_person_id,
        topic_id: night.topic_id,
        starts_at: night.starts_at,
        title: night.title,
        attendance_count: night.attendance_count,
        notes: night.notes,
        is_example: night.is_example,
        is_trial: night.is_trial,
        venue_tbc: night.venue_tbc,
        guest_code: night.guest_code,
        host_key: night.host_key,
        ticket_url: night.ticket_url,
        capacity: night.capacity || 25,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );
    throwIf(error);
    const session = await client
      .from("live_sessions")
      .upsert({ night_id: night.id, slide_index: 0 }, { onConflict: "night_id", ignoreDuplicates: true });
    throwIf(session.error);
  });
}

export async function deleteNightRecord(id: string): Promise<void> {
  return write("deleteNightRecord", async () => {
    const { error } = await requireSupabase().from("nights").delete().eq("id", id);
    throwIf(error);
  });
}

function topicFromRow(row: Row): Topic {
  return {
    id: String(row.id),
    slug: String(row.slug ?? "") || topicSlug(String(row.title ?? "")),
    title: String(row.title),
    video_url: String(row.video_url ?? ""),
    youtube_url: String(row.youtube_url ?? ""),
    video_title: String(row.video_title ?? ""),
    channel_name: String(row.channel_name ?? ""),
    duration: String(row.duration ?? ""),
    video_placeholder: Boolean(row.video_placeholder),
    concept: String(row.concept ?? ""),
    host_tips: String(row.host_tips ?? ""),
    proposed: Boolean(row.proposed),
    new_proposal: Boolean(row.new_proposal),
  };
}

export async function listTopics(): Promise<Topic[]> {
  return read("listTopics", [], async () => {
    const client = requireSupabase();
    const topics = await client.from("topics").select("*");
    throwIf(topics.error);
    const nights = await client.from("nights").select("topic_id, starts_at");
    throwIf(nights.error);
    const firstStart = new Map<string, string>();
    for (const night of nights.data ?? []) {
      const topicId = night.topic_id ? String(night.topic_id) : "";
      if (!topicId) continue;
      const starts = iso(night.starts_at);
      const current = firstStart.get(topicId);
      if (!current || starts < current) firstStart.set(topicId, starts);
    }
    return ((topics.data ?? []) as Row[])
      .map(topicFromRow)
      .sort((a, b) => {
        const aStart = firstStart.get(a.id) ?? "9999";
        const bStart = firstStart.get(b.id) ?? "9999";
        return aStart.localeCompare(bStart) || a.title.localeCompare(b.title);
      });
  });
}

export async function getTopic(idOrSlug: string): Promise<Topic | null> {
  return read("getTopic", null, async () => {
    const client = requireSupabase();
    if (isUuid(idOrSlug)) {
      const byId = await client.from("topics").select("*").eq("id", idOrSlug).maybeSingle();
      throwIf(byId.error);
      if (byId.data) return topicFromRow(byId.data as Row);
    }
    const bySlug = await client.from("topics").select("*").eq("slug", idOrSlug).maybeSingle();
    if (!bySlug.error && bySlug.data) return topicFromRow(bySlug.data as Row);
    const topics = await client.from("topics").select("*");
    throwIf(topics.error);
    return (
      ((topics.data ?? []) as Row[])
        .map(topicFromRow)
        .find((topic) => topic.id === idOrSlug || topic.slug === idOrSlug) ?? null
    );
  });
}

export async function listTopicItems(topicId: string): Promise<TopicItem[]> {
  return read("listTopicItems", [], async () => {
    const { data, error } = await requireSupabase()
      .from("topic_items")
      .select("*")
      .eq("topic_id", topicId)
      .order("position")
      .order("id");
    throwIf(error);
    return ((data ?? []) as Row[]).map((row) => ({
      id: String(row.id),
      topic_id: String(row.topic_id),
      position: Number(row.position),
      kind: row.kind as TopicItem["kind"],
      body: String(row.body ?? ""),
      poll_kind: (row.poll_kind as TopicItem["poll_kind"]) ?? null,
      poll_options: String(row.poll_options ?? "[]"),
    }));
  });
}

export async function saveTopicRecord(topic: Topic): Promise<void> {
  return write("saveTopicRecord", async () => {
    const client = requireSupabase();
    const slug = await uniqueTopicSlug({
      ...topic,
      slug: topic.slug?.trim() || topicSlug(topic.title),
    });
    const { error } = await client.from("topics").upsert(
      {
        id: topic.id,
        slug,
        title: topic.title,
        video_url: topic.video_url,
        youtube_url: topic.youtube_url,
        video_title: topic.video_title,
        channel_name: topic.channel_name,
        duration: topic.duration,
        video_placeholder: topic.video_placeholder,
        concept: topic.concept,
        host_tips: topic.host_tips,
        proposed: topic.proposed,
        new_proposal: topic.new_proposal,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );
    throwIf(error);
    const nights = await client
      .from("nights")
      .update({ title: topic.title, updated_at: new Date().toISOString() })
      .eq("topic_id", topic.id);
    throwIf(nights.error);
  });
}

export async function deleteTopicRecord(id: string): Promise<void> {
  return write("deleteTopicRecord", async () => {
    const { error } = await requireSupabase().from("topics").delete().eq("id", id);
    throwIf(error);
  });
}

export async function saveTopicItem(item: TopicItem): Promise<void> {
  return write("saveTopicItem", async () => {
    const { error } = await requireSupabase().from("topic_items").upsert(
      {
        id: item.id,
        topic_id: item.topic_id,
        position: item.position,
        kind: item.kind,
        body: item.body,
        poll_kind: item.poll_kind,
        poll_options: item.poll_options,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );
    throwIf(error);
  });
}

export async function deleteTopicItemRecord(id: string): Promise<void> {
  return write("deleteTopicItemRecord", async () => {
    const { error } = await requireSupabase().from("topic_items").delete().eq("id", id);
    throwIf(error);
  });
}

export async function buildLiveSlides(night: Night): Promise<LiveSlide[]> {
  return read("buildLiveSlides", [], async () => {
    const topicTitle = night.topic_title || night.title || "Today";
    const slides: LiveSlide[] = [];
    const host = await getHostByPersonId(night.host_person_id);
    const hostSlide: LiveSlide | null = host
      ? {
          kind: "host",
          slug: host.slug,
          displayName: host.display_name,
          photoUrl: host.photo_url,
          bio: host.bio,
          hasTip: Boolean(host.venmo || host.cash_app || host.paypal),
        }
      : null;
    if (!night.topic_id) {
      slides.push({
        kind: "video",
        topic: topicTitle,
        youtubeUrl: "",
        videoTitle: "",
        channelName: "",
        duration: "",
      });
      if (hostSlide) slides.push(hostSlide);
    } else {
      const topicResult = await requireSupabase().from("topics").select("*").eq("id", night.topic_id).maybeSingle();
      throwIf(topicResult.error);
      const topic = topicResult.data ? topicFromRow(topicResult.data as Row) : null;
      if (topic) {
        slides.push({
          kind: "video",
          topic: topic.title,
          youtubeUrl: topic.youtube_url || "",
          videoTitle: topic.video_title || "",
          channelName: topic.channel_name || "",
          duration: topic.duration || "",
        });
        if (hostSlide) slides.push(hostSlide);
        slides.push({
          kind: "concept",
          topic: topic.title,
          concept: topic.concept,
          videoUrl: topic.youtube_url || topic.video_url,
          videoPlaceholder: !topic.youtube_url,
        });
        const items = await requireSupabase()
          .from("topic_items")
          .select("*")
          .eq("topic_id", topic.id)
          .order("position")
          .order("id");
        throwIf(items.error);
        for (const row of (items.data ?? []) as Row[]) {
          if (row.kind === "question") {
            slides.push({
              kind: "question",
              id: String(row.id),
              body: String(row.body ?? ""),
              position: Number(row.position),
            });
          }
        }
      } else {
        slides.push({
          kind: "video",
          topic: topicTitle,
          youtubeUrl: "",
          videoTitle: "",
          channelName: "",
          duration: "",
        });
        if (hostSlide) slides.push(hostSlide);
      }
    }
    slides.push({ kind: "close", topic: topicTitle });
    return slides;
  });
}

export async function getLiveSession(nightId: string) {
  return read(
    "getLiveSession",
    { night_id: nightId, slide_index: 0, timer_started_at: null, timer_minutes: null },
    async () => {
      const { data, error } = await requireSupabase()
        .from("live_sessions")
        .select("*")
        .eq("night_id", nightId)
        .maybeSingle();
      throwIf(error);
      if (data) {
        return {
          night_id: nightId,
          slide_index: Number(data.slide_index ?? 0),
          timer_started_at: data.timer_started_at ? iso(data.timer_started_at) : null,
          timer_minutes: (data.timer_minutes as number | null) ?? null,
        };
      }
      return { night_id: nightId, slide_index: 0, timer_started_at: null, timer_minutes: null };
    },
  );
}

export async function setSlideIndex(nightId: string, index: number): Promise<void> {
  return write("setSlideIndex", async () => {
    const { error } = await requireSupabase().from("live_sessions").upsert(
      {
        night_id: nightId,
        slide_index: index,
        timer_started_at: null,
        timer_minutes: null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "night_id" },
    );
    throwIf(error);
  });
}

export async function startTimer(nightId: string, minutes: number): Promise<void> {
  return write("startTimer", async () => {
    const client = requireSupabase();
    const existing = await client.from("live_sessions").select("night_id").eq("night_id", nightId).maybeSingle();
    throwIf(existing.error);
    const stamp = {
      timer_started_at: new Date().toISOString(),
      timer_minutes: minutes,
      updated_at: new Date().toISOString(),
    };
    const result = existing.data
      ? await client.from("live_sessions").update(stamp).eq("night_id", nightId)
      : await client.from("live_sessions").insert({ night_id: nightId, slide_index: 0, ...stamp });
    throwIf(result.error);
  });
}

export async function pollResults(nightId: string, slideId: string): Promise<PollResult[]> {
  return read("pollResults", [], async () => {
    const { data, error } = await requireSupabase()
      .from("poll_votes")
      .select("value")
      .eq("night_id", nightId)
      .eq("slide_id", slideId);
    throwIf(error);
    const counts = new Map<string, number>();
    for (const row of data ?? []) {
      const value = String(row.value);
      counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([value, count]) => ({ value, count }));
  });
}

export async function castVote(input: {
  nightId: string;
  slideId: string;
  voterKey: string;
  value: string;
}): Promise<void> {
  return write("castVote", async () => {
    const { error } = await requireSupabase().from("poll_votes").upsert(
      {
        night_id: input.nightId,
        slide_id: input.slideId,
        voter_key: input.voterKey,
        value: input.value,
        created_at: new Date().toISOString(),
      },
      { onConflict: "night_id,slide_id,voter_key" },
    );
    throwIf(error);
  });
}

export async function addGuestQuestion(nightId: string, body: string): Promise<void> {
  return write("addGuestQuestion", async () => {
    const { error } = await requireSupabase()
      .from("guest_questions")
      .insert({ id: newId(), night_id: nightId, body });
    throwIf(error);
  });
}

export async function listGuestQuestions(nightId: string) {
  return read("listGuestQuestions", [], async () => {
    const { data, error } = await requireSupabase()
      .from("guest_questions")
      .select("id, body, status, created_at")
      .eq("night_id", nightId)
      .order("created_at", { ascending: false });
    throwIf(error);
    return (data ?? []).map((row) => ({
      id: String(row.id),
      body: String(row.body),
      status: String(row.status),
      created_at: iso(row.created_at),
    }));
  });
}

export async function setQuestionStatus(id: string, status: "open" | "done"): Promise<void> {
  return write("setQuestionStatus", async () => {
    const { error } = await requireSupabase().from("guest_questions").update({ status }).eq("id", id);
    throwIf(error);
  });
}

export async function listRsvps(nightId: string) {
  return read("listRsvps", [], async () => {
    const { data, error } = await requireSupabase()
      .from("rsvps")
      .select("created_at, member_free, status, person_id, people!rsvps_person_id_fkey ( id, name, email )")
      .eq("night_id", nightId)
      .order("created_at");
    throwIf(error);
    return ((data ?? []) as Row[]).map((row) => {
      const person = one(row.people as Row | Row[] | null);
      return {
        id: String(person?.id ?? ""),
        name: String(person?.name ?? ""),
        email: String(person?.email ?? ""),
        person_id: String(row.person_id ?? person?.id ?? ""),
        created_at: iso(row.created_at),
        member_free: Boolean(row.member_free),
        status: String(row.status ?? "going"),
      };
    });
  });
}

export async function addRsvp(nightId: string, personId: string): Promise<void> {
  return write("addRsvp", async () => {
    const person = await loadPerson(personId);
    const { error } = await requireSupabase().from("rsvps").upsert(
      {
        night_id: nightId,
        person_id: personId,
        email: person?.email ?? "",
        member_free: false,
      },
      { onConflict: "night_id,person_id", ignoreDuplicates: true },
    );
    throwIf(error);
  });
}

async function memberFreeNightsUsed(email: string): Promise<number> {
  const { data, error } = await requireSupabase()
    .from("rsvps")
    .select("created_at")
    .eq("email", normalizeEmail(email))
    .eq("member_free", true)
    .in("status", ["going", "attended", "no_show"])
    .gte("created_at", losAngelesMonthStartIso());
  throwIf(error);
  return data?.length ?? 0;
}

export async function rsvpForMember(input: {
  nightId: string;
  personId: string;
  email: string;
  status?: "going" | "waitlist";
}): Promise<{ memberFree: boolean; paidNight: boolean; ticketUrl: string; used: number }> {
  return write("rsvpForMember", async () => {
    const email = normalizeEmail(input.email);
    const status = input.status ?? "going";
    const nights = await loadNights({ id: input.nightId });
    const night = nights[0] ?? null;
    const members = await requireSupabase()
      .from("members")
      .select("id")
      .eq("email", email)
      .eq("status", "active");
    throwIf(members.error);
    const used = await memberFreeNightsUsed(email);
    const isMember = (members.data?.length ?? 0) > 0;
    const memberFree = isMember && used < 2 && status === "going";
    const { error } = await requireSupabase().from("rsvps").upsert(
      {
        night_id: input.nightId,
        person_id: input.personId,
        email,
        member_free: memberFree,
        status,
      },
      { onConflict: "night_id,person_id" },
    );
    throwIf(error);
    return {
      memberFree,
      paidNight: isMember && !memberFree && status === "going",
      ticketUrl: night?.ticket_url ?? "",
      used: memberFree ? used + 1 : used,
    };
  });
}

export async function listMembersWithUsage() {
  return read("listMembersWithUsage", [], async () => {
    const { data, error } = await requireSupabase().from("members").select("*").order("email");
    throwIf(error);
    return Promise.all(
      (data ?? []).map(async (row) => ({
        id: String(row.id),
        email: String(row.email),
        name: String(row.name ?? ""),
        status: String(row.status),
        plan: String(row.plan),
        source: String(row.source),
        started_at: iso(row.started_at),
        free_nights_used: await memberFreeNightsUsed(String(row.email)),
      })),
    );
  });
}

async function saveMemberInternal(input: {
  email: string;
  name?: string;
  status?: "active" | "paused" | "cancelled";
  plan?: "monthly" | "yearly";
}): Promise<void> {
  const email = normalizeEmail(input.email);
  if (!isEmail(email)) throw new Error("Enter a valid email.");
  const client = requireSupabase();
  const existing = await client.from("members").select("id, name").eq("email", email).maybeSingle();
  throwIf(existing.error);
  if (existing.data) {
    const { error } = await client
      .from("members")
      .update({
        name: input.name?.trim() ? input.name.trim() : existing.data.name,
        status: input.status ?? "active",
        plan: input.plan ?? "monthly",
        updated_at: new Date().toISOString(),
      })
      .eq("id", existing.data.id);
    throwIf(error);
  } else {
    const { error } = await client.from("members").insert({
      id: newId(),
      email,
      name: input.name?.trim() ?? "",
      status: input.status ?? "active",
      plan: input.plan ?? "monthly",
      source: "eventship",
      started_at: new Date().toISOString(),
    });
    throwIf(error);
  }
  await upsertPersonInternal({ email, name: input.name, role: "member" });
}

export async function saveMember(input: {
  email: string;
  name?: string;
  status?: "active" | "paused" | "cancelled";
  plan?: "monthly" | "yearly";
}): Promise<void> {
  return write("saveMember", () => saveMemberInternal(input));
}

export async function importMembers(emails: string[], plan: "monthly" | "yearly" = "monthly") {
  return write("importMembers", async () => {
    let count = 0;
    for (const raw of emails) {
      const email = normalizeEmail(raw);
      if (!isEmail(email)) continue;
      await saveMemberInternal({ email, plan, status: "active" });
      count += 1;
    }
    return count;
  });
}

export async function setMemberTier(personId: string, tier: string): Promise<void> {
  return write("setMemberTier", async () => {
    const { error } = await requireSupabase()
      .from("people")
      .update({ member_tier: tier.trim(), updated_at: new Date().toISOString() })
      .eq("id", personId);
    throwIf(error);
  });
}

export async function setPersonRoles(personId: string, roles: PersonRole[]): Promise<void> {
  return write("setPersonRoles", async () => {
    const client = requireSupabase();
    const removed = await client.from("person_roles").delete().eq("person_id", personId);
    throwIf(removed.error);
    for (const role of roles) await addRoleInternal(personId, role);
  });
}

export async function deletePersonRecord(id: string): Promise<void> {
  return write("deletePersonRecord", async () => {
    const { error } = await requireSupabase().from("people").delete().eq("id", id);
    throwIf(error);
  });
}

export async function updateNotes(
  table: "people" | "hosts" | "venues" | "nights",
  id: string,
  notes: string,
): Promise<void> {
  return write("updateNotes", async () => {
    const client = requireSupabase();
    const stamp = { notes, updated_at: new Date().toISOString() };
    const result =
      table === "hosts"
        ? await client.from("hosts").update(stamp).eq("person_id", id)
        : await client.from(table).update(stamp).eq("id", id);
    throwIf(result.error);
  });
}

export async function addSurveyResponse(input: {
  nightId: string;
  conversation: string;
  topicLanded: string;
  comeAgain: string;
  note: string;
  email: string;
}): Promise<void> {
  return write("addSurveyResponse", async () => {
    const { error } = await requireSupabase().from("surveys").insert({
      id: newId(),
      night_id: input.nightId,
      conversation: input.conversation,
      topic_landed: input.topicLanded,
      come_again: input.comeAgain,
      note: input.note,
      email: input.email,
    });
    throwIf(error);
  });
}

export async function listSurveyResponses(nightId: string): Promise<SurveyResponse[]> {
  return read("listSurveyResponses", [], async () => {
    const { data, error } = await requireSupabase()
      .from("surveys")
      .select("*")
      .eq("night_id", nightId)
      .order("created_at", { ascending: false });
    throwIf(error);
    return (data ?? []).map((row) => ({
      id: String(row.id),
      night_id: String(row.night_id),
      conversation: String(row.conversation),
      topic_landed: String(row.topic_landed),
      come_again: String(row.come_again),
      note: String(row.note ?? ""),
      email: String(row.email ?? ""),
      created_at: iso(row.created_at),
    }));
  });
}

export async function addHostApplication(input: {
  name: string;
  email: string;
  phone: string;
  city: string;
  thursdayEvenings: boolean;
  sundayAfternoons: boolean;
  whyHost: string;
  experience: string;
  link: string;
  topicFrom: string;
  heardAbout: string;
}): Promise<void> {
  return write("addHostApplication", async () => {
    const person = await upsertPersonInternal({
      name: input.name,
      email: input.email,
      city: input.city,
      role: "host_applicant",
    });
    const inserted = await requireSupabase().from("host_applications").insert({
      id: newId(),
      person_id: person.id,
      name: input.name,
      email: input.email,
      phone: input.phone,
      city: input.city,
      thursday_evenings: input.thursdayEvenings,
      sunday_afternoons: input.sundayAfternoons,
      why_host: input.whyHost,
      experience: input.experience,
      link: input.link,
      topic_from: input.topicFrom,
      heard_about: input.heardAbout,
      status: "new",
      notes: "",
    });
    throwIf(inserted.error);
    const signup = await requireSupabase().from("signups").insert({
      id: newId(),
      person_id: person.id,
      kind: "host_interest",
      payload: { name: input.name, email: input.email, city: input.city, topicFrom: input.topicFrom },
    });
    throwIf(signup.error);
  });
}

export async function listHostApplications(status?: string): Promise<HostApplication[]> {
  return read("listHostApplications", [], async () => {
    let query = requireSupabase().from("host_applications").select("*").order("created_at", { ascending: false });
    if (status) query = query.eq("status", status);
    const { data, error } = await query;
    throwIf(error);
    return ((data ?? []) as Row[]).map((row) => ({
      id: String(row.id),
      person_id: (row.person_id as string | null) ?? null,
      name: String(row.name),
      email: String(row.email),
      phone: String(row.phone ?? ""),
      city: String(row.city),
      thursday_evenings: Boolean(row.thursday_evenings),
      sunday_afternoons: Boolean(row.sunday_afternoons),
      why_host: String(row.why_host),
      experience: String(row.experience ?? ""),
      link: String(row.link ?? ""),
      topic_from: String(row.topic_from ?? ""),
      heard_about: String(row.heard_about ?? ""),
      status: row.status as ApplicationStatus,
      notes: String(row.notes ?? ""),
      created_at: iso(row.created_at),
      updated_at: iso(row.updated_at),
    }));
  });
}

export async function updateHostApplication(input: {
  id: string;
  status: ApplicationStatus;
  notes: string;
}): Promise<void> {
  return write("updateHostApplication", async () => {
    const { error } = await requireSupabase()
      .from("host_applications")
      .update({
        status: input.status,
        notes: input.notes,
        updated_at: new Date().toISOString(),
      })
      .eq("id", input.id);
    throwIf(error);
  });
}

export async function addNightRecap(input: {
  nightId: string;
  headcount: number;
  howItWent: string;
  anythingToFix: string;
}): Promise<void> {
  return write("addNightRecap", async () => {
    const client = requireSupabase();
    const inserted = await client.from("recaps").insert({
      id: newId(),
      night_id: input.nightId,
      headcount: input.headcount,
      how_it_went: input.howItWent,
      anything_to_fix: input.anythingToFix,
    });
    throwIf(inserted.error);
    const updated = await client
      .from("nights")
      .update({ attendance_count: input.headcount, updated_at: new Date().toISOString() })
      .eq("id", input.nightId);
    throwIf(updated.error);
  });
}

export async function listNightRecaps(nightId: string): Promise<NightRecap[]> {
  return read("listNightRecaps", [], async () => {
    const { data, error } = await requireSupabase()
      .from("recaps")
      .select("*")
      .eq("night_id", nightId)
      .order("created_at", { ascending: false });
    throwIf(error);
    return (data ?? []).map((row) => ({
      id: String(row.id),
      night_id: String(row.night_id),
      headcount: Number(row.headcount),
      how_it_went: String(row.how_it_went),
      anything_to_fix: String(row.anything_to_fix ?? ""),
      created_at: iso(row.created_at),
    }));
  });
}

export async function addContactMessage(input: {
  name: string;
  email: string;
  message: string;
}): Promise<void> {
  return write("addContactMessage", async () => {
    const { error } = await requireSupabase().from("contact_messages").insert({
      id: newId(),
      name: input.name,
      email: normalizeEmail(input.email),
      message: input.message,
    });
    throwIf(error);
  });
}

export async function addBusinessLead(input: {
  name: string;
  email: string;
  company: string;
  city: string;
  notes: string;
}): Promise<void> {
  return write("addBusinessLead", async () => {
    const { error } = await requireSupabase().from("business_leads").insert({
      id: newId(),
      name: input.name,
      email: normalizeEmail(input.email),
      company: input.company,
      city: input.city,
      notes: input.notes,
    });
    throwIf(error);
  });
}
