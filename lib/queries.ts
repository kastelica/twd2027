import { sql, sqlOne } from "./db";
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

function asRoles(value: unknown): PersonRole[] {
  if (Array.isArray(value)) {
    return value.filter((role): role is PersonRole =>
      PERSON_ROLES.includes(role as PersonRole),
    );
  }
  if (typeof value === "string" && value.startsWith("{")) {
    return value
      .slice(1, -1)
      .split(",")
      .map((part) => part.replaceAll('"', "").trim())
      .filter((role): role is PersonRole => PERSON_ROLES.includes(role as PersonRole));
  }
  return [];
}

export async function listUpcomingNights(city?: string): Promise<Night[]> {
  const params: unknown[] = [];
  let where = "n.starts_at >= now() - interval '6 hours' and n.is_trial = false";
  if (city) {
    params.push(city);
    where += ` and n.city = $${params.length}`;
  }
  return sql<Night>(
    `select n.*,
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
            (select count(*)::int from rsvps r where r.night_id = n.id) as rsvp_count
     from nights n
     left join venues v on v.id = n.venue_id
     left join people p on p.id = n.host_person_id
     left join topics t on t.id = n.topic_id
     where ${where}
     order by n.starts_at asc`,
    params,
  );
}

export async function listNights(filters: {
  city?: string;
  upcoming?: boolean;
}): Promise<Night[]> {
  const params: unknown[] = [];
  const clauses: string[] = [];
  if (filters.city) {
    params.push(filters.city);
    clauses.push(`n.city = $${params.length}`);
  }
  if (filters.upcoming) clauses.push("n.starts_at >= now() - interval '6 hours'");
  const where = clauses.length ? `where ${clauses.join(" and ")}` : "";
  return sql<Night>(
    `select n.*,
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
            (select count(*)::int from rsvps r where r.night_id = n.id) as rsvp_count
     from nights n
     left join venues v on v.id = n.venue_id
     left join people p on p.id = n.host_person_id
     left join topics t on t.id = n.topic_id
     ${where}
     order by n.starts_at desc`,
    params,
  );
}

export async function getNight(id: string): Promise<Night | null> {
  return sqlOne<Night>(
    `select n.*,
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
            (select count(*)::int from rsvps r where r.night_id = n.id) as rsvp_count
     from nights n
     left join venues v on v.id = n.venue_id
     left join people p on p.id = n.host_person_id
     left join topics t on t.id = n.topic_id
     where n.id = $1`,
    [id],
  );
}

const DEMO_GUEST_PATH = "putoff";
const DEMO_NIGHT_ID = "dddddddd-dddd-4ddd-8ddd-ddddddddddd1";

export async function getNightByCode(code: string): Promise<Night | null> {
  if (code === DEMO_GUEST_PATH) return getNight(DEMO_NIGHT_ID);
  return sqlOne<Night>(
    `select n.*,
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
            (select count(*)::int from rsvps r where r.night_id = n.id) as rsvp_count
     from nights n
     left join venues v on v.id = n.venue_id
     left join people p on p.id = n.host_person_id
     left join topics t on t.id = n.topic_id
     where n.guest_code = $1`,
    [code],
  );
}

export async function listCities(): Promise<string[]> {
  const rows = await sql<{ city: string }>(
    `select city from nights
     where is_trial = false
     group by city
     order by case when city = 'San Diego' then 0 when city = 'Phoenix' then 1 else 2 end, city`,
  );
  return rows.map((row) => row.city);
}

export async function listPeople(filters: {
  q?: string;
  role?: string;
}): Promise<Person[]> {
  const params: unknown[] = [];
  const clauses: string[] = [];
  if (filters.q) {
    params.push(`%${filters.q.toLowerCase()}%`);
    clauses.push(
      `(lower(p.name) like $${params.length} or lower(p.email) like $${params.length} or lower(p.city) like $${params.length})`,
    );
  }
  if (filters.role) {
    params.push(filters.role);
    clauses.push(
      `exists (select 1 from person_roles pr where pr.person_id = p.id and pr.role = $${params.length})`,
    );
  }
  const where = clauses.length ? `where ${clauses.join(" and ")}` : "";
  const rows = await sql<Person & { roles: unknown }>(
    `select p.*,
            coalesce(
              (select array_agg(pr.role order by pr.role) from person_roles pr where pr.person_id = p.id),
              '{}'
            ) as roles
     from people p
     ${where}
     order by p.updated_at desc`,
    params,
  );
  return rows.map((row) => ({ ...row, roles: asRoles(row.roles) }));
}

export async function getPerson(id: string): Promise<Person | null> {
  const row = await sqlOne<Person & { roles: unknown }>(
    `select p.*,
            coalesce(
              (select array_agg(pr.role order by pr.role) from person_roles pr where pr.person_id = p.id),
              '{}'
            ) as roles
     from people p where p.id = $1`,
    [id],
  );
  return row ? { ...row, roles: asRoles(row.roles) } : null;
}

export async function upsertPerson(input: {
  name?: string;
  email: string;
  city?: string;
  role?: PersonRole;
}): Promise<Person> {
  const email = normalizeEmail(input.email);
  if (!isEmail(email)) throw new Error("Enter a valid email.");
  const existing = await sqlOne<{ id: string }>("select id from people where email = $1", [
    email,
  ]);
  const id = existing?.id ?? newId();
  if (existing) {
    await sql(
      `update people
       set name = case when $2 <> '' then $2 else name end,
           city = case when $3 <> '' then $3 else city end,
           updated_at = now()
       where id = $1`,
      [id, input.name?.trim() ?? "", input.city?.trim() ?? ""],
    );
  } else {
    await sql(
      `insert into people (id, name, email, city) values ($1, $2, $3, $4)`,
      [id, input.name?.trim() ?? "", email, input.city?.trim() ?? ""],
    );
  }
  if (input.role) {
    await sql(
      `insert into person_roles (person_id, role) values ($1, $2)
       on conflict do nothing`,
      [id, input.role],
    );
  }
  const person = await getPerson(id);
  if (!person) throw new Error("Could not save that person.");
  return person;
}

export async function addRole(personId: string, role: PersonRole): Promise<void> {
  await sql(
    `insert into person_roles (person_id, role) values ($1, $2) on conflict do nothing`,
    [personId, role],
  );
}

export async function saveForm(input: {
  kind: "email_signup" | "membership_interest" | "host_interest" | "rsvp";
  personId: string;
  payload: Record<string, string>;
}): Promise<void> {
  await sql(
    `insert into form_submissions (id, person_id, kind, payload) values ($1, $2, $3, $4)`,
    [newId(), input.personId, input.kind, JSON.stringify(input.payload)],
  );
}

export async function listHosts(status?: string): Promise<Host[]> {
  const params: unknown[] = [];
  let where = "";
  if (status) {
    params.push(status);
    where = `where h.status = $1`;
  }
  return sql<Host>(
    `select h.*, p.name, p.email, p.city
     from hosts h
     join people p on p.id = h.person_id
     ${where}
     order by p.name`,
    params,
  );
}

export async function upsertHost(input: {
  personId: string;
  status: HostStatus;
  regularNight?: string;
  notes?: string;
}): Promise<void> {
  await sql(
    `insert into hosts (person_id, status, regular_night, notes)
     values ($1, $2, $3, $4)
     on conflict (person_id) do update
     set status = excluded.status,
         regular_night = excluded.regular_night,
         notes = excluded.notes,
         updated_at = now()`,
    [input.personId, input.status, input.regularNight ?? "", input.notes ?? ""],
  );
  await addRole(input.personId, input.status === "applied" ? "host_applicant" : "host");
}

export async function listVenues(city?: string): Promise<Venue[]> {
  if (city) {
    return sql<Venue>("select * from venues where city = $1 order by name", [city]);
  }
  return sql<Venue>("select * from venues order by city, name");
}

export async function getVenue(id: string): Promise<Venue | null> {
  return sqlOne<Venue>("select * from venues where id = $1", [id]);
}

export async function listTopics(): Promise<Topic[]> {
  return sql<Topic>(
    `select t.* from topics t
     order by (select min(n.starts_at) from nights n where n.topic_id = t.id) nulls last, t.title`,
  );
}

export async function getTopic(id: string): Promise<Topic | null> {
  return sqlOne<Topic>("select * from topics where id = $1", [id]);
}

export async function listTopicItems(topicId: string): Promise<TopicItem[]> {
  return sql<TopicItem>(
    "select * from topic_items where topic_id = $1 order by position, id",
    [topicId],
  );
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
  }
  if (night.topic_id) {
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
      const items = await listTopicItems(topic.id);
      for (const item of items) {
        if (item.kind === "question") {
          slides.push({
            kind: "question",
            id: item.id,
            body: item.body,
            position: item.position,
          });
        }
      }
    }
  }
  slides.push({ kind: "close", topic: topicTitle });
  return slides;
}

export async function getLiveSession(nightId: string) {
  const existing = await sqlOne<{
    night_id: string;
    slide_index: number;
    timer_started_at: string | null;
    timer_minutes: number | null;
  }>("select * from live_sessions where night_id = $1", [nightId]);
  if (existing) return existing;
  await sql(
    "insert into live_sessions (night_id, slide_index) values ($1, 0) on conflict do nothing",
    [nightId],
  );
  return {
    night_id: nightId,
    slide_index: 0,
    timer_started_at: null,
    timer_minutes: null,
  };
}

export async function setSlideIndex(nightId: string, index: number): Promise<void> {
  await getLiveSession(nightId);
  await sql(
    `update live_sessions
     set slide_index = $2, timer_started_at = null, timer_minutes = null, updated_at = now()
     where night_id = $1`,
    [nightId, index],
  );
}

export async function startTimer(nightId: string, minutes: number): Promise<void> {
  await getLiveSession(nightId);
  await sql(
    `update live_sessions
     set timer_started_at = now(), timer_minutes = $2, updated_at = now()
     where night_id = $1`,
    [nightId, minutes],
  );
}

export async function pollResults(nightId: string, slideId: string): Promise<PollResult[]> {
  return sql<PollResult>(
    `select value, count(*)::int as count
     from poll_votes
     where night_id = $1 and slide_id = $2
     group by value
     order by value`,
    [nightId, slideId],
  );
}

export async function castVote(input: {
  nightId: string;
  slideId: string;
  voterKey: string;
  value: string;
}): Promise<void> {
  await sql(
    `insert into poll_votes (night_id, slide_id, voter_key, value)
     values ($1, $2, $3, $4)
     on conflict (night_id, slide_id, voter_key)
     do update set value = excluded.value, created_at = now()`,
    [input.nightId, input.slideId, input.voterKey, input.value],
  );
}

export async function addGuestQuestion(nightId: string, body: string): Promise<void> {
  await sql(`insert into guest_questions (id, night_id, body) values ($1, $2, $3)`, [
    newId(),
    nightId,
    body,
  ]);
}

export async function listGuestQuestions(nightId: string) {
  return sql<{ id: string; body: string; status: string; created_at: string }>(
    `select id, body, status, created_at from guest_questions
     where night_id = $1 order by created_at desc`,
    [nightId],
  );
}

export async function setQuestionStatus(id: string, status: "open" | "done"): Promise<void> {
  await sql(`update guest_questions set status = $2 where id = $1`, [id, status]);
}

export async function listRsvps(nightId: string) {
  return sql<{ id: string; name: string; email: string; created_at: string }>(
    `select p.id, p.name, p.email, r.created_at
     from rsvps r join people p on p.id = r.person_id
     where r.night_id = $1
     order by r.created_at`,
    [nightId],
  );
}

export async function addRsvp(nightId: string, personId: string): Promise<void> {
  await sql(
    `insert into rsvps (night_id, person_id) values ($1, $2) on conflict do nothing`,
    [nightId, personId],
  );
}

export async function setMemberTier(personId: string, tier: string): Promise<void> {
  await sql(
    `update people set member_tier = $2, updated_at = now() where id = $1`,
    [personId, tier.trim()],
  );
}

export async function setPersonRoles(personId: string, roles: PersonRole[]): Promise<void> {
  await sql(`delete from person_roles where person_id = $1`, [personId]);
  for (const role of roles) {
    await addRole(personId, role);
  }
}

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

export async function addSurveyResponse(input: {
  nightId: string;
  conversation: string;
  topicLanded: string;
  comeAgain: string;
  note: string;
  email: string;
}): Promise<void> {
  await sql(
    `insert into survey_responses
      (id, night_id, conversation, topic_landed, come_again, note, email)
     values ($1, $2, $3, $4, $5, $6, $7)`,
    [
      newId(),
      input.nightId,
      input.conversation,
      input.topicLanded,
      input.comeAgain,
      input.note,
      input.email,
    ],
  );
}

export async function listSurveyResponses(nightId: string): Promise<SurveyResponse[]> {
  return sql<SurveyResponse>(
    `select * from survey_responses where night_id = $1 order by created_at desc`,
    [nightId],
  );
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
  await sql(
    `insert into host_applications (
        id, person_id, name, email, phone, city, thursday_evenings, sunday_afternoons,
        why_host, experience, link, topic_from, heard_about, status, notes
      ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,'new','')`,
    [
      newId(),
      person.id,
      input.name,
      input.email,
      input.phone,
      input.city,
      input.thursdayEvenings,
      input.sundayAfternoons,
      input.whyHost,
      input.experience,
      input.link,
      input.topicFrom,
      input.heardAbout,
    ],
  );
  await saveForm({
    kind: "host_interest",
    personId: person.id,
    payload: {
      name: input.name,
      email: input.email,
      city: input.city,
      topicFrom: input.topicFrom,
    },
  });
}

export async function listHostApplications(status?: string): Promise<HostApplication[]> {
  const params: unknown[] = [];
  let where = "";
  if (status) {
    params.push(status);
    where = "where status = $1";
  }
  return sql<HostApplication>(
    `select * from host_applications ${where} order by created_at desc`,
    params,
  );
}

export async function updateHostApplication(input: {
  id: string;
  status: ApplicationStatus;
  notes: string;
}): Promise<void> {
  await sql(
    `update host_applications
     set status = $2, notes = $3, updated_at = now()
     where id = $1`,
    [input.id, input.status, input.notes],
  );
}

export async function addNightRecap(input: {
  nightId: string;
  headcount: number;
  howItWent: string;
  anythingToFix: string;
}): Promise<void> {
  await sql(
    `insert into night_recaps (id, night_id, headcount, how_it_went, anything_to_fix)
     values ($1, $2, $3, $4, $5)`,
    [newId(), input.nightId, input.headcount, input.howItWent, input.anythingToFix],
  );
  await sql(
    `update nights set attendance_count = $2, updated_at = now() where id = $1`,
    [input.nightId, input.headcount],
  );
}

export async function listNightRecaps(nightId: string): Promise<NightRecap[]> {
  return sql<NightRecap>(
    `select * from night_recaps where night_id = $1 order by created_at desc`,
    [nightId],
  );
}

export async function updateNotes(
  table: "people" | "hosts" | "venues" | "nights",
  id: string,
  notes: string,
): Promise<void> {
  if (table === "hosts") {
    await sql(`update hosts set notes = $2, updated_at = now() where person_id = $1`, [
      id,
      notes,
    ]);
    return;
  }
  await sql(`update ${table} set notes = $2, updated_at = now() where id = $1`, [id, notes]);
}
