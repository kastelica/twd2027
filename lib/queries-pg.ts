import { db } from "./db";
import { isEmail, newId, normalizeEmail } from "./ids";
import type {
  ApplicationStatus,
  Host,
  HostApplication,
  HostStatus,
  LiveSlide,
  Night,
  NightRecap,
  Person,
  PersonRole,
  PollResult,
  Topic,
  TopicItem,
  Venue,
} from "./types";
import { PERSON_ROLES } from "./types";
import type { NightRecord } from "./content";
import { newGuestCode, newHostKey } from "./ids";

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

function iso(value: unknown): string {
  if (!value) return "";
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

function nightFromRow(row: Record<string, unknown>): Night {
  return {
    id: String(row.id),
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
    venue_name: (row.venue_name as string | null) ?? null,
    host_name: (row.host_name as string | null) ?? null,
    topic_title: (row.topic_title as string | null) ?? null,
    video_url: (row.video_url as string | null) ?? null,
    youtube_url: (row.youtube_url as string | null) ?? null,
    video_title: (row.video_title as string | null) ?? null,
    channel_name: (row.channel_name as string | null) ?? null,
    duration: (row.duration as string | null) ?? null,
    video_placeholder: (row.video_placeholder as boolean | null) ?? null,
    concept: (row.concept as string | null) ?? null,
    topic_proposed: (row.topic_proposed as boolean | null) ?? null,
    topic_host_tips: (row.topic_host_tips as string | null) ?? null,
    rsvp_count: Number(row.rsvp_count ?? 0),
  };
}

const NIGHT_SELECT = `
  select n.*,
         v.name as venue_name,
         p.name as host_name,
         t.title as topic_title,
         t.video_url,
         t.youtube_url,
         t.video_title,
         t.channel_name,
         t.duration,
         t.video_placeholder,
         t.concept,
         t.proposed as topic_proposed,
         t.host_tips as topic_host_tips,
         (select count(*)::int from twd.rsvps r where r.night_id = n.id) as rsvp_count
  from twd.nights n
  left join twd.venues v on v.id = n.venue_id
  left join twd.people p on p.id = n.host_person_id
  left join twd.topics t on t.id = n.topic_id
`;

export async function listUpcomingNights(city?: string): Promise<Night[]> {
  const sql = db();
  const rows = city
    ? await sql.unsafe(
        `${NIGHT_SELECT}
         where n.starts_at >= now() - interval '6 hours' and n.is_trial = false and n.city = $1
         order by n.starts_at asc`,
        [city],
      )
    : await sql.unsafe(
        `${NIGHT_SELECT}
         where n.starts_at >= now() - interval '6 hours' and n.is_trial = false
         order by n.starts_at asc`,
      );
  return rows.map((row) => nightFromRow(row as Record<string, unknown>));
}

export async function listNights(filters: { city?: string; upcoming?: boolean }): Promise<Night[]> {
  const sql = db();
  const clauses: string[] = [];
  const params: string[] = [];
  if (filters.city) {
    params.push(filters.city);
    clauses.push(`n.city = $${params.length}`);
  }
  if (filters.upcoming) clauses.push(`n.starts_at >= now() - interval '6 hours'`);
  const where = clauses.length ? `where ${clauses.join(" and ")}` : "";
  const rows = await sql.unsafe(`${NIGHT_SELECT} ${where} order by n.starts_at desc`, params);
  return rows.map((row) => nightFromRow(row as Record<string, unknown>));
}

export async function getNight(id: string): Promise<Night | null> {
  const rows = await db().unsafe(`${NIGHT_SELECT} where n.id = $1`, [id]);
  return rows[0] ? nightFromRow(rows[0] as Record<string, unknown>) : null;
}

const DEMO_GUEST_PATH = "putoff";
const DEMO_NIGHT_ID = "dddddddd-dddd-4ddd-8ddd-ddddddddddd1";

export async function getNightByCode(code: string): Promise<Night | null> {
  if (code === DEMO_GUEST_PATH) return getNight(DEMO_NIGHT_ID);
  const rows = await db().unsafe(`${NIGHT_SELECT} where n.guest_code = $1`, [code]);
  return rows[0] ? nightFromRow(rows[0] as Record<string, unknown>) : null;
}

export async function listCities(): Promise<string[]> {
  const rows = await db()`select name from twd.cities order by sort_order, name`;
  if (rows.length) return rows.map((row) => String(row.name));
  const fallback = await db()`
    select city from twd.nights where is_trial = false group by city
    order by case when city = 'San Diego' then 0 when city = 'Phoenix' then 1 else 2 end, city
  `;
  return fallback.map((row) => String(row.city));
}

async function rolesFor(personId: string): Promise<PersonRole[]> {
  const rows = await db()`select role from twd.person_roles where person_id = ${personId} order by role`;
  return rows
    .map((row) => String(row.role))
    .filter((role): role is PersonRole => PERSON_ROLES.includes(role as PersonRole));
}

function personFromRow(row: Record<string, unknown>, roles: PersonRole[]): Person {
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

export async function listPeople(filters: { q?: string; role?: string }): Promise<Person[]> {
  const sql = db();
  const rows = await sql`select * from twd.people order by updated_at desc`;
  const people = await Promise.all(
    rows.map(async (row) => personFromRow(row as Record<string, unknown>, await rolesFor(String(row.id)))),
  );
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
}

export async function getPerson(id: string): Promise<Person | null> {
  const rows = await db()`select * from twd.people where id = ${id}`;
  if (!rows[0]) return null;
  return personFromRow(rows[0] as Record<string, unknown>, await rolesFor(id));
}

export async function upsertPerson(input: {
  name?: string;
  email: string;
  city?: string;
  role?: PersonRole;
}): Promise<Person> {
  const email = normalizeEmail(input.email);
  if (!isEmail(email)) throw new Error("Enter a valid email.");
  const sql = db();
  const existing = await sql`select * from twd.people where email = ${email}`;
  const id = existing[0] ? String(existing[0].id) : newId();
  if (existing[0]) {
    await sql`
      update twd.people
      set name = case when ${input.name?.trim() ?? ""} <> '' then ${input.name?.trim() ?? ""} else name end,
          city = case when ${input.city?.trim() ?? ""} <> '' then ${input.city?.trim() ?? ""} else city end,
          updated_at = now()
      where id = ${id}
    `;
  } else {
    await sql`
      insert into twd.people (id, name, email, city)
      values (${id}, ${input.name?.trim() ?? ""}, ${email}, ${input.city?.trim() ?? ""})
    `;
  }
  if (input.role) await addRole(id, input.role);
  const person = await getPerson(id);
  if (!person) throw new Error("Could not save that person.");
  return person;
}

export async function addRole(personId: string, role: PersonRole): Promise<void> {
  await db()`
    insert into twd.person_roles (person_id, role) values (${personId}, ${role})
    on conflict do nothing
  `;
}

export async function saveForm(input: {
  kind: "email_signup" | "membership_interest" | "host_interest" | "rsvp" | "contact" | "business";
  personId: string;
  payload: Record<string, string>;
}): Promise<void> {
  await db()`
    insert into twd.signups (id, person_id, kind, payload)
    values (${newId()}, ${input.personId}, ${input.kind}, ${JSON.stringify(input.payload)}::jsonb)
  `;
}

export async function listHosts(status?: string): Promise<Host[]> {
  const rows = status
    ? await db()`
        select h.*, p.name, p.email, p.city
        from twd.hosts h join twd.people p on p.id = h.person_id
        where h.status = ${status}
        order by p.name
      `
    : await db()`
        select h.*, p.name, p.email, p.city
        from twd.hosts h join twd.people p on p.id = h.person_id
        order by p.name
      `;
  return rows.map((row) => ({
    person_id: String(row.person_id),
    status: row.status as HostStatus,
    regular_night: String(row.regular_night ?? ""),
    notes: String(row.notes ?? ""),
    name: String(row.name ?? ""),
    email: String(row.email ?? ""),
    city: String(row.city ?? ""),
  }));
}

export async function upsertHost(input: {
  personId: string;
  status: HostStatus;
  regularNight?: string;
  notes?: string;
}): Promise<void> {
  await db()`
    insert into twd.hosts (person_id, status, regular_night, notes)
    values (${input.personId}, ${input.status}, ${input.regularNight ?? ""}, ${input.notes ?? ""})
    on conflict (person_id) do update
    set status = excluded.status,
        regular_night = excluded.regular_night,
        notes = excluded.notes,
        updated_at = now()
  `;
  await addRole(input.personId, input.status === "applied" ? "host_applicant" : "host");
}

function venueFromRow(row: Record<string, unknown>): Venue {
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
  const rows = city
    ? await db()`select * from twd.venues where city = ${city} order by name`
    : await db()`select * from twd.venues order by city, name`;
  return rows.map((row) => venueFromRow(row as Record<string, unknown>));
}

export async function getVenue(id: string): Promise<Venue | null> {
  const rows = await db()`select * from twd.venues where id = ${id}`;
  return rows[0] ? venueFromRow(rows[0] as Record<string, unknown>) : null;
}

export async function saveVenueRecord(venue: Venue): Promise<void> {
  await db()`
    insert into twd.venues (
      id, name, city, contact_person_id, contact_name, contact_email, contact_phone,
      notes, quiet_enough, has_wifi, is_example, updated_at
    ) values (
      ${venue.id}, ${venue.name}, ${venue.city}, ${venue.contact_person_id}, ${venue.contact_name},
      ${venue.contact_email}, ${venue.contact_phone}, ${venue.notes}, ${venue.quiet_enough},
      ${venue.has_wifi}, ${venue.is_example}, now()
    )
    on conflict (id) do update set
      name = excluded.name,
      city = excluded.city,
      contact_name = excluded.contact_name,
      contact_email = excluded.contact_email,
      contact_phone = excluded.contact_phone,
      notes = excluded.notes,
      quiet_enough = excluded.quiet_enough,
      has_wifi = excluded.has_wifi,
      is_example = excluded.is_example,
      updated_at = now()
  `;
}

export async function deleteVenueRecord(id: string): Promise<void> {
  await db()`delete from twd.venues where id = ${id}`;
}

export async function getNightRecord(id: string): Promise<NightRecord | null> {
  const night = await getNight(id);
  if (!night) return null;
  const { venue_name, host_name, topic_title, video_url, youtube_url, video_title, channel_name, duration, video_placeholder, concept, topic_proposed, topic_host_tips, rsvp_count, ...record } = night;
  void venue_name; void host_name; void topic_title; void video_url; void youtube_url; void video_title; void channel_name; void duration; void video_placeholder; void concept; void topic_proposed; void topic_host_tips; void rsvp_count;
  return record;
}

export function blankNightRecord(id: string): NightRecord {
  return {
    id,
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
  };
}

export async function saveNightRecord(night: NightRecord): Promise<void> {
  await db()`
    insert into twd.nights (
      id, city, venue_id, host_person_id, topic_id, starts_at, title, attendance_count,
      notes, is_example, is_trial, venue_tbc, guest_code, host_key, ticket_url, updated_at
    ) values (
      ${night.id}, ${night.city}, ${night.venue_id}, ${night.host_person_id}, ${night.topic_id},
      ${night.starts_at}, ${night.title}, ${night.attendance_count}, ${night.notes},
      ${night.is_example}, ${night.is_trial}, ${night.venue_tbc}, ${night.guest_code},
      ${night.host_key}, ${night.ticket_url}, now()
    )
    on conflict (id) do update set
      city = excluded.city,
      venue_id = excluded.venue_id,
      host_person_id = excluded.host_person_id,
      topic_id = excluded.topic_id,
      starts_at = excluded.starts_at,
      title = excluded.title,
      attendance_count = excluded.attendance_count,
      notes = excluded.notes,
      is_example = excluded.is_example,
      is_trial = excluded.is_trial,
      venue_tbc = excluded.venue_tbc,
      ticket_url = excluded.ticket_url,
      updated_at = now()
  `;
  await db()`
    insert into twd.live_sessions (night_id, slide_index) values (${night.id}, 0)
    on conflict do nothing
  `;
}

export async function deleteNightRecord(id: string): Promise<void> {
  await db()`delete from twd.nights where id = ${id}`;
}

function topicFromRow(row: Record<string, unknown>): Topic {
  return {
    id: String(row.id),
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
  const rows = await db()`
    select t.* from twd.topics t
    order by (select min(n.starts_at) from twd.nights n where n.topic_id = t.id) nulls last, t.title
  `;
  return rows.map((row) => topicFromRow(row as Record<string, unknown>));
}

export async function getTopic(id: string): Promise<Topic | null> {
  const rows = await db()`select * from twd.topics where id = ${id}`;
  return rows[0] ? topicFromRow(rows[0] as Record<string, unknown>) : null;
}

export async function listTopicItems(topicId: string): Promise<TopicItem[]> {
  const rows = await db()`
    select * from twd.topic_items where topic_id = ${topicId} order by position, id
  `;
  return rows.map((row) => ({
    id: String(row.id),
    topic_id: String(row.topic_id),
    position: Number(row.position),
    kind: row.kind as TopicItem["kind"],
    body: String(row.body ?? ""),
    poll_kind: (row.poll_kind as TopicItem["poll_kind"]) ?? null,
    poll_options: String(row.poll_options ?? "[]"),
  }));
}

export async function saveTopicRecord(topic: Topic): Promise<void> {
  await db()`
    insert into twd.topics (
      id, title, video_url, youtube_url, video_title, channel_name, duration,
      video_placeholder, concept, host_tips, proposed, new_proposal, updated_at
    ) values (
      ${topic.id}, ${topic.title}, ${topic.video_url}, ${topic.youtube_url}, ${topic.video_title},
      ${topic.channel_name}, ${topic.duration}, ${topic.video_placeholder}, ${topic.concept},
      ${topic.host_tips}, ${topic.proposed}, ${topic.new_proposal}, now()
    )
    on conflict (id) do update set
      title = excluded.title,
      video_url = excluded.video_url,
      youtube_url = excluded.youtube_url,
      video_title = excluded.video_title,
      channel_name = excluded.channel_name,
      duration = excluded.duration,
      video_placeholder = excluded.video_placeholder,
      concept = excluded.concept,
      host_tips = excluded.host_tips,
      proposed = excluded.proposed,
      new_proposal = excluded.new_proposal,
      updated_at = now()
  `;
  await db()`update twd.nights set title = ${topic.title}, updated_at = now() where topic_id = ${topic.id}`;
}

export async function deleteTopicRecord(id: string): Promise<void> {
  await db()`delete from twd.topics where id = ${id}`;
}

export async function saveTopicItem(item: TopicItem): Promise<void> {
  await db()`
    insert into twd.topic_items (id, topic_id, position, kind, body, poll_kind, poll_options, updated_at)
    values (${item.id}, ${item.topic_id}, ${item.position}, ${item.kind}, ${item.body}, ${item.poll_kind}, ${item.poll_options}, now())
    on conflict (id) do update set
      position = excluded.position,
      kind = excluded.kind,
      body = excluded.body,
      poll_kind = excluded.poll_kind,
      poll_options = excluded.poll_options,
      updated_at = now()
  `;
}

export async function deleteTopicItemRecord(id: string): Promise<void> {
  await db()`delete from twd.topic_items where id = ${id}`;
}

export async function buildLiveSlides(night: Night): Promise<LiveSlide[]> {
  const topicTitle = night.topic_title || night.title || "Tonight";
  const slides: LiveSlide[] = [];
  if (!night.topic_id) {
    slides.push({
      kind: "video",
      topic: topicTitle,
      youtubeUrl: "",
      videoTitle: "",
      channelName: "",
      duration: "",
    });
  } else {
    const topic = await getTopic(night.topic_id);
    if (topic) {
      slides.push({
        kind: "video",
        topic: topic.title,
        youtubeUrl: topic.youtube_url || "",
        videoTitle: topic.video_title || "",
        channelName: topic.channel_name || "",
        duration: topic.duration || "",
      });
      slides.push({
        kind: "concept",
        topic: topic.title,
        concept: topic.concept,
        videoUrl: topic.youtube_url || topic.video_url,
        videoPlaceholder: !topic.youtube_url,
      });
      for (const item of await listTopicItems(topic.id)) {
        if (item.kind === "question") {
          slides.push({ kind: "question", id: item.id, body: item.body, position: item.position });
        }
      }
    }
  }
  slides.push({ kind: "close", topic: topicTitle });
  return slides;
}

export async function getLiveSession(nightId: string) {
  const rows = await db()`select * from twd.live_sessions where night_id = ${nightId}`;
  if (rows[0]) {
    return {
      night_id: nightId,
      slide_index: Number(rows[0].slide_index ?? 0),
      timer_started_at: rows[0].timer_started_at ? iso(rows[0].timer_started_at) : null,
      timer_minutes: (rows[0].timer_minutes as number | null) ?? null,
    };
  }
  return { night_id: nightId, slide_index: 0, timer_started_at: null, timer_minutes: null };
}

export async function setSlideIndex(nightId: string, index: number): Promise<void> {
  await db()`
    insert into twd.live_sessions (night_id, slide_index, timer_started_at, timer_minutes, updated_at)
    values (${nightId}, ${index}, null, null, now())
    on conflict (night_id) do update set
      slide_index = excluded.slide_index,
      timer_started_at = null,
      timer_minutes = null,
      updated_at = now()
  `;
}

export async function startTimer(nightId: string, minutes: number): Promise<void> {
  await getLiveSession(nightId);
  await db()`
    insert into twd.live_sessions (night_id, slide_index, timer_started_at, timer_minutes, updated_at)
    values (${nightId}, 0, now(), ${minutes}, now())
    on conflict (night_id) do update set
      timer_started_at = now(),
      timer_minutes = ${minutes},
      updated_at = now()
  `;
}

export async function pollResults(nightId: string, slideId: string): Promise<PollResult[]> {
  const rows = await db()`
    select value, count(*)::int as count
    from twd.poll_votes
    where night_id = ${nightId} and slide_id = ${slideId}
    group by value
    order by value
  `;
  return rows.map((row) => ({ value: String(row.value), count: Number(row.count) }));
}

export async function castVote(input: {
  nightId: string;
  slideId: string;
  voterKey: string;
  value: string;
}): Promise<void> {
  await db()`
    insert into twd.poll_votes (night_id, slide_id, voter_key, value)
    values (${input.nightId}, ${input.slideId}, ${input.voterKey}, ${input.value})
    on conflict (night_id, slide_id, voter_key)
    do update set value = excluded.value, created_at = now()
  `;
}

export async function addGuestQuestion(nightId: string, body: string): Promise<void> {
  await db()`insert into twd.guest_questions (id, night_id, body) values (${newId()}, ${nightId}, ${body})`;
}

export async function listGuestQuestions(nightId: string) {
  const rows = await db()`
    select id, body, status, created_at from twd.guest_questions
    where night_id = ${nightId} order by created_at desc
  `;
  return rows.map((row) => ({
    id: String(row.id),
    body: String(row.body),
    status: String(row.status),
    created_at: iso(row.created_at),
  }));
}

export async function setQuestionStatus(id: string, status: "open" | "done"): Promise<void> {
  await db()`update twd.guest_questions set status = ${status} where id = ${id}`;
}

export async function listRsvps(nightId: string) {
  const rows = await db()`
    select p.id, p.name, p.email, r.created_at, r.member_free
    from twd.rsvps r join twd.people p on p.id = r.person_id
    where r.night_id = ${nightId}
    order by r.created_at
  `;
  return rows.map((row) => ({
    id: String(row.id),
    name: String(row.name ?? ""),
    email: String(row.email ?? ""),
    created_at: iso(row.created_at),
    member_free: Boolean(row.member_free),
  }));
}

export async function addRsvp(nightId: string, personId: string): Promise<void> {
  const person = await getPerson(personId);
  await db()`
    insert into twd.rsvps (night_id, person_id, email, member_free)
    values (${nightId}, ${personId}, ${person?.email ?? ""}, false)
    on conflict do nothing
  `;
}

export async function memberFreeNightsUsed(email: string): Promise<number> {
  const rows = await db()`
    select count(*)::int as n
    from twd.rsvps
    where email = ${normalizeEmail(email)}
      and member_free = true
      and (created_at at time zone 'America/Los_Angeles')
        >= date_trunc('month', now() at time zone 'America/Los_Angeles')
  `;
  return Number(rows[0]?.n ?? 0);
}

export async function rsvpForMember(input: {
  nightId: string;
  personId: string;
  email: string;
}): Promise<{ memberFree: boolean; paidNight: boolean; ticketUrl: string; used: number }> {
  const email = normalizeEmail(input.email);
  const night = await getNight(input.nightId);
  const members = await db()`
    select * from twd.members where email = ${email} and status = 'active'
  `;
  const used = await memberFreeNightsUsed(email);
  const memberFree = members.length > 0 && used < 2;
  await db()`
    insert into twd.rsvps (night_id, person_id, email, member_free)
    values (${input.nightId}, ${input.personId}, ${email}, ${memberFree})
    on conflict (night_id, person_id) do update set
      email = excluded.email,
      member_free = excluded.member_free
  `;
  return {
    memberFree,
    paidNight: members.length > 0 && !memberFree,
    ticketUrl: night?.ticket_url ?? "",
    used: memberFree ? used + 1 : used,
  };
}

export async function listMembersWithUsage() {
  const rows = await db()`select * from twd.members order by email`;
  return Promise.all(
    rows.map(async (row) => ({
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
}

export async function saveMember(input: {
  email: string;
  name?: string;
  status?: "active" | "paused" | "cancelled";
  plan?: "monthly" | "yearly";
}): Promise<void> {
  const email = normalizeEmail(input.email);
  if (!isEmail(email)) throw new Error("Enter a valid email.");
  await db()`
    insert into twd.members (id, email, name, status, plan, source, started_at)
    values (${newId()}, ${email}, ${input.name?.trim() ?? ""}, ${input.status ?? "active"}, ${input.plan ?? "monthly"}, 'eventship', now())
    on conflict (email) do update set
      name = case when ${input.name?.trim() ?? ""} <> '' then ${input.name?.trim() ?? ""} else twd.members.name end,
      status = ${input.status ?? "active"},
      plan = ${input.plan ?? "monthly"},
      updated_at = now()
  `;
  await upsertPerson({ email, name: input.name, role: "member" });
}

export async function importMembers(emails: string[], plan: "monthly" | "yearly" = "monthly") {
  let count = 0;
  for (const raw of emails) {
    const email = normalizeEmail(raw);
    if (!isEmail(email)) continue;
    await saveMember({ email, plan, status: "active" });
    count += 1;
  }
  return count;
}

export async function setMemberTier(personId: string, tier: string): Promise<void> {
  await db()`update twd.people set member_tier = ${tier.trim()}, updated_at = now() where id = ${personId}`;
}

export async function setPersonRoles(personId: string, roles: PersonRole[]): Promise<void> {
  await db()`delete from twd.person_roles where person_id = ${personId}`;
  for (const role of roles) await addRole(personId, role);
}

export async function deletePersonRecord(id: string): Promise<void> {
  await db()`delete from twd.people where id = ${id}`;
}

export async function updateNotes(
  table: "people" | "hosts" | "venues" | "nights",
  id: string,
  notes: string,
): Promise<void> {
  if (table === "hosts") {
    await db()`update twd.hosts set notes = ${notes}, updated_at = now() where person_id = ${id}`;
    return;
  }
  if (table === "people") {
    await db()`update twd.people set notes = ${notes}, updated_at = now() where id = ${id}`;
    return;
  }
  if (table === "venues") {
    await db()`update twd.venues set notes = ${notes}, updated_at = now() where id = ${id}`;
    return;
  }
  await db()`update twd.nights set notes = ${notes}, updated_at = now() where id = ${id}`;
}

export async function addSurveyResponse(input: {
  nightId: string;
  conversation: string;
  topicLanded: string;
  comeAgain: string;
  note: string;
  email: string;
}): Promise<void> {
  await db()`
    insert into twd.surveys (id, night_id, conversation, topic_landed, come_again, note, email)
    values (${newId()}, ${input.nightId}, ${input.conversation}, ${input.topicLanded}, ${input.comeAgain}, ${input.note}, ${input.email})
  `;
}

export async function listSurveyResponses(nightId: string): Promise<SurveyResponse[]> {
  const rows = await db()`
    select * from twd.surveys where night_id = ${nightId} order by created_at desc
  `;
  return rows.map((row) => ({
    id: String(row.id),
    night_id: String(row.night_id),
    conversation: String(row.conversation),
    topic_landed: String(row.topic_landed),
    come_again: String(row.come_again),
    note: String(row.note ?? ""),
    email: String(row.email ?? ""),
    created_at: iso(row.created_at),
  }));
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
  const person = await upsertPerson({
    name: input.name,
    email: input.email,
    city: input.city,
    role: "host_applicant",
  });
  await db()`
    insert into twd.host_applications (
      id, person_id, name, email, phone, city, thursday_evenings, sunday_afternoons,
      why_host, experience, link, topic_from, heard_about, status, notes
    ) values (
      ${newId()}, ${person.id}, ${input.name}, ${input.email}, ${input.phone}, ${input.city},
      ${input.thursdayEvenings}, ${input.sundayAfternoons}, ${input.whyHost}, ${input.experience},
      ${input.link}, ${input.topicFrom}, ${input.heardAbout}, 'new', ''
    )
  `;
  await saveForm({
    kind: "host_interest",
    personId: person.id,
    payload: { name: input.name, email: input.email, city: input.city, topicFrom: input.topicFrom },
  });
}

export async function listHostApplications(status?: string): Promise<HostApplication[]> {
  const rows = status
    ? await db()`select * from twd.host_applications where status = ${status} order by created_at desc`
    : await db()`select * from twd.host_applications order by created_at desc`;
  return rows.map((row) => ({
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
}

export async function updateHostApplication(input: {
  id: string;
  status: ApplicationStatus;
  notes: string;
}): Promise<void> {
  await db()`
    update twd.host_applications
    set status = ${input.status}, notes = ${input.notes}, updated_at = now()
    where id = ${input.id}
  `;
}

export async function addNightRecap(input: {
  nightId: string;
  headcount: number;
  howItWent: string;
  anythingToFix: string;
}): Promise<void> {
  await db()`
    insert into twd.recaps (id, night_id, headcount, how_it_went, anything_to_fix)
    values (${newId()}, ${input.nightId}, ${input.headcount}, ${input.howItWent}, ${input.anythingToFix})
  `;
  await db()`
    update twd.nights set attendance_count = ${input.headcount}, updated_at = now()
    where id = ${input.nightId}
  `;
}

export async function listNightRecaps(nightId: string): Promise<NightRecap[]> {
  const rows = await db()`
    select * from twd.recaps where night_id = ${nightId} order by created_at desc
  `;
  return rows.map((row) => ({
    id: String(row.id),
    night_id: String(row.night_id),
    headcount: Number(row.headcount),
    how_it_went: String(row.how_it_went),
    anything_to_fix: String(row.anything_to_fix ?? ""),
    created_at: iso(row.created_at),
  }));
}

export async function addContactMessage(input: {
  name: string;
  email: string;
  message: string;
}): Promise<void> {
  await db()`
    insert into twd.contact_messages (id, name, email, message)
    values (${newId()}, ${input.name}, ${normalizeEmail(input.email)}, ${input.message})
  `;
}

export async function addBusinessLead(input: {
  name: string;
  email: string;
  company: string;
  city: string;
  notes: string;
}): Promise<void> {
  await db()`
    insert into twd.business_leads (id, name, email, company, city, notes)
    values (${newId()}, ${input.name}, ${normalizeEmail(input.email)}, ${input.company}, ${input.city}, ${input.notes})
  `;
}
