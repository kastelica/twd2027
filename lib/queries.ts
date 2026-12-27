import {
  CITIES,
  HOSTS,
  NIGHTS,
  PEOPLE,
  TOPICS,
  VENUES,
  type HostRecord,
  type NightRecord,
} from "./content";
import { isEmail, newGuestCode, newHostKey, newId, normalizeEmail } from "./ids";
import { getRecord, listRecords, putRecord } from "./store";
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

type RsvpRecord = {
  night_id: string;
  person_id: string;
  created_at: string;
};

type LiveSession = {
  night_id: string;
  slide_index: number;
  timer_started_at: string | null;
  timer_minutes: number | null;
};

type PollVote = {
  night_id: string;
  slide_id: string;
  voter_key: string;
  value: string;
};

type GuestQuestion = {
  id: string;
  night_id: string;
  body: string;
  status: string;
  created_at: string;
};

function nowIso(): string {
  return new Date().toISOString();
}

function topicById(id: string | null): Topic | null {
  if (!id) return null;
  const topic = TOPICS.find((item) => item.id === id);
  if (!topic) return null;
  const { questions, ...rest } = topic;
  void questions;
  return rest;
}

async function storedPeople(): Promise<Person[]> {
  return listRecords<Person>("people");
}

async function allPeople(): Promise<Person[]> {
  const stored = await storedPeople();
  const byId = new Map<string, Person>();
  for (const person of PEOPLE) byId.set(person.id, { ...person, roles: [...person.roles] });
  for (const person of stored) {
    const existing = byId.get(person.id);
    byId.set(person.id, {
      ...(existing ?? person),
      ...person,
      roles: person.roles?.length ? person.roles : existing?.roles ?? [],
    });
  }
  return [...byId.values()];
}

async function storedHosts(): Promise<HostRecord[]> {
  return listRecords<HostRecord>("hosts");
}

async function allHosts(): Promise<Host[]> {
  const people = await allPeople();
  const byPerson = new Map(people.map((person) => [person.id, person]));
  const merged = new Map<string, HostRecord>();
  for (const host of HOSTS) merged.set(host.person_id, host);
  for (const host of await storedHosts()) merged.set(host.person_id, host);
  return [...merged.values()]
    .map((host) => {
      const person = byPerson.get(host.person_id);
      return {
        ...host,
        name: person?.name ?? "",
        email: person?.email ?? "",
        city: person?.city ?? "",
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

async function allVenues(): Promise<Venue[]> {
  const stored = await listRecords<Venue>("venues");
  const byId = new Map<string, Venue>();
  for (const venue of VENUES) byId.set(venue.id, venue);
  for (const venue of stored) byId.set(venue.id, venue);
  return [...byId.values()].sort((a, b) => a.city.localeCompare(b.city) || a.name.localeCompare(b.name));
}

async function allNightRecords(): Promise<NightRecord[]> {
  const stored = await listRecords<NightRecord>("nights");
  const byId = new Map<string, NightRecord>();
  for (const night of NIGHTS) byId.set(night.id, night);
  for (const night of stored) byId.set(night.id, { ...byId.get(night.id), ...night });
  return [...byId.values()];
}

async function rsvpCounts(): Promise<Map<string, number>> {
  const counts = new Map<string, number>();
  for (const rsvp of await listRecords<RsvpRecord>("rsvps")) {
    counts.set(rsvp.night_id, (counts.get(rsvp.night_id) ?? 0) + 1);
  }
  return counts;
}

async function hydrateNight(record: NightRecord, counts?: Map<string, number>): Promise<Night> {
  const venues = await allVenues();
  const people = await allPeople();
  const topic = topicById(record.topic_id);
  const venue = venues.find((item) => item.id === record.venue_id);
  const host = people.find((item) => item.id === record.host_person_id);
  const rsvpMap = counts ?? (await rsvpCounts());
  return {
    ...record,
    venue_name: venue?.name ?? null,
    host_name: host?.name ?? null,
    topic_title: topic?.title ?? null,
    video_url: topic?.video_url ?? null,
    youtube_url: topic?.youtube_url ?? null,
    video_title: topic?.video_title ?? null,
    channel_name: topic?.channel_name ?? null,
    duration: topic?.duration ?? null,
    video_placeholder: topic ? topic.video_placeholder : null,
    concept: topic?.concept ?? null,
    topic_proposed: topic?.proposed ?? null,
    topic_host_tips: topic?.host_tips ?? null,
    rsvp_count: rsvpMap.get(record.id) ?? 0,
  };
}

function upcomingCutoff(): number {
  return Date.now() - 6 * 60 * 60 * 1000;
}

export async function listUpcomingNights(city?: string): Promise<Night[]> {
  const counts = await rsvpCounts();
  const records = (await allNightRecords())
    .filter((night) => !night.is_trial && new Date(night.starts_at).getTime() >= upcomingCutoff())
    .filter((night) => (city ? night.city === city : true))
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  return Promise.all(records.map((night) => hydrateNight(night, counts)));
}

export async function listNights(filters: {
  city?: string;
  upcoming?: boolean;
}): Promise<Night[]> {
  const counts = await rsvpCounts();
  const records = (await allNightRecords())
    .filter((night) => (filters.city ? night.city === filters.city : true))
    .filter((night) =>
      filters.upcoming ? new Date(night.starts_at).getTime() >= upcomingCutoff() : true,
    )
    .sort((a, b) => b.starts_at.localeCompare(a.starts_at));
  return Promise.all(records.map((night) => hydrateNight(night, counts)));
}

export async function getNight(id: string): Promise<Night | null> {
  const record = (await allNightRecords()).find((night) => night.id === id);
  return record ? hydrateNight(record) : null;
}

const DEMO_GUEST_PATH = "putoff";
const DEMO_NIGHT_ID = "dddddddd-dddd-4ddd-8ddd-ddddddddddd1";

export async function getNightByCode(code: string): Promise<Night | null> {
  if (code === DEMO_GUEST_PATH) return getNight(DEMO_NIGHT_ID);
  const record = (await allNightRecords()).find((night) => night.guest_code === code);
  return record ? hydrateNight(record) : null;
}

export async function listCities(): Promise<string[]> {
  const fromNights = new Set(
    (await allNightRecords()).filter((night) => !night.is_trial).map((night) => night.city),
  );
  const ordered = CITIES.filter((city) => fromNights.has(city));
  for (const city of fromNights) {
    if (!ordered.includes(city)) ordered.push(city);
  }
  return ordered;
}

export async function listPeople(filters: {
  q?: string;
  role?: string;
}): Promise<Person[]> {
  const q = filters.q?.toLowerCase() ?? "";
  return (await allPeople())
    .filter((person) => {
      if (filters.role && !person.roles.includes(filters.role as PersonRole)) return false;
      if (!q) return true;
      return (
        person.name.toLowerCase().includes(q) ||
        person.email.toLowerCase().includes(q) ||
        person.city.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
}

export async function getPerson(id: string): Promise<Person | null> {
  return (await allPeople()).find((person) => person.id === id) ?? null;
}

export async function upsertPerson(input: {
  name?: string;
  email: string;
  city?: string;
  role?: PersonRole;
}): Promise<Person> {
  const email = normalizeEmail(input.email);
  if (!isEmail(email)) throw new Error("Enter a valid email.");
  const existing = (await allPeople()).find((person) => person.email === email);
  const stamp = nowIso();
  const person: Person = existing
    ? {
        ...existing,
        name: input.name?.trim() ? input.name.trim() : existing.name,
        city: input.city?.trim() ? input.city.trim() : existing.city,
        updated_at: stamp,
        roles: [...existing.roles],
      }
    : {
        id: newId(),
        name: input.name?.trim() ?? "",
        email,
        city: input.city?.trim() ?? "",
        notes: "",
        member_tier: "",
        created_at: stamp,
        updated_at: stamp,
        roles: [],
      };
  if (input.role && PERSON_ROLES.includes(input.role) && !person.roles.includes(input.role)) {
    person.roles.push(input.role);
  }
  await putRecord("people", person.id, person);
  return person;
}

export async function addRole(personId: string, role: PersonRole): Promise<void> {
  const person = await getPerson(personId);
  if (!person) return;
  if (!person.roles.includes(role)) person.roles.push(role);
  person.updated_at = nowIso();
  await putRecord("people", person.id, person);
}

export async function saveForm(input: {
  kind: "email_signup" | "membership_interest" | "host_interest" | "rsvp";
  personId: string;
  payload: Record<string, string>;
}): Promise<void> {
  const id = newId();
  await putRecord("form_submissions", id, {
    id,
    person_id: input.personId,
    kind: input.kind,
    payload: input.payload,
    created_at: nowIso(),
  });
}

export async function listHosts(status?: string): Promise<Host[]> {
  const hosts = await allHosts();
  return status ? hosts.filter((host) => host.status === status) : hosts;
}

export async function upsertHost(input: {
  personId: string;
  status: HostStatus;
  regularNight?: string;
  notes?: string;
}): Promise<void> {
  await putRecord<HostRecord>("hosts", input.personId, {
    person_id: input.personId,
    status: input.status,
    regular_night: input.regularNight ?? "",
    notes: input.notes ?? "",
  });
  await addRole(input.personId, input.status === "applied" ? "host_applicant" : "host");
}

export async function listVenues(city?: string): Promise<Venue[]> {
  const venues = await allVenues();
  return city ? venues.filter((venue) => venue.city === city) : venues;
}

export async function getVenue(id: string): Promise<Venue | null> {
  return (await allVenues()).find((venue) => venue.id === id) ?? null;
}

export async function saveVenueRecord(venue: Venue): Promise<void> {
  await putRecord("venues", venue.id, venue);
}

export async function saveNightRecord(night: NightRecord): Promise<void> {
  await putRecord("nights", night.id, night);
}

export async function getNightRecord(id: string): Promise<NightRecord | null> {
  return (await allNightRecords()).find((night) => night.id === id) ?? null;
}

export function blankNightRecord(id: string): NightRecord {
  return {
    id,
    city: "San Diego",
    venue_id: null,
    host_person_id: null,
    deck_id: null,
    topic_id: null,
    starts_at: nowIso(),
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

export async function listTopics(): Promise<Topic[]> {
  const nights = await allNightRecords();
  return TOPICS.map(({ questions, ...topic }) => {
    void questions;
    return topic;
  }).sort((a, b) => {
    const aStart = nights
      .filter((night) => night.topic_id === a.id)
      .map((night) => night.starts_at)
      .sort()[0];
    const bStart = nights
      .filter((night) => night.topic_id === b.id)
      .map((night) => night.starts_at)
      .sort()[0];
    if (aStart && bStart) return aStart.localeCompare(bStart);
    if (aStart) return -1;
    if (bStart) return 1;
    return a.title.localeCompare(b.title);
  });
}

export async function getTopic(id: string): Promise<Topic | null> {
  return topicById(id);
}

export async function listTopicItems(topicId: string): Promise<TopicItem[]> {
  return TOPICS.find((topic) => topic.id === topicId)?.questions ?? [];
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
  const existing = await getRecord<LiveSession>("live_sessions", nightId);
  if (existing) return existing;
  return {
    night_id: nightId,
    slide_index: 0,
    timer_started_at: null,
    timer_minutes: null,
  };
}

export async function setSlideIndex(nightId: string, index: number): Promise<void> {
  await putRecord<LiveSession>("live_sessions", nightId, {
    night_id: nightId,
    slide_index: index,
    timer_started_at: null,
    timer_minutes: null,
  });
}

export async function startTimer(nightId: string, minutes: number): Promise<void> {
  const session = await getLiveSession(nightId);
  await putRecord<LiveSession>("live_sessions", nightId, {
    ...session,
    timer_started_at: nowIso(),
    timer_minutes: minutes,
  });
}

export async function pollResults(nightId: string, slideId: string): Promise<PollResult[]> {
  const counts = new Map<string, number>();
  for (const vote of await listRecords<PollVote>("poll_votes")) {
    if (vote.night_id !== nightId || vote.slide_id !== slideId) continue;
    counts.set(vote.value, (counts.get(vote.value) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([value, count]) => ({ value, count }));
}

export async function castVote(input: {
  nightId: string;
  slideId: string;
  voterKey: string;
  value: string;
}): Promise<void> {
  const id = `${input.nightId}__${input.slideId}__${input.voterKey}`;
  await putRecord<PollVote>("poll_votes", id, {
    night_id: input.nightId,
    slide_id: input.slideId,
    voter_key: input.voterKey,
    value: input.value,
  });
}

export async function addGuestQuestion(nightId: string, body: string): Promise<void> {
  const id = newId();
  await putRecord<GuestQuestion>("guest_questions", id, {
    id,
    night_id: nightId,
    body,
    status: "open",
    created_at: nowIso(),
  });
}

export async function listGuestQuestions(nightId: string) {
  return (await listRecords<GuestQuestion>("guest_questions"))
    .filter((question) => question.night_id === nightId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function setQuestionStatus(id: string, status: "open" | "done"): Promise<void> {
  const question = await getRecord<GuestQuestion>("guest_questions", id);
  if (!question) return;
  await putRecord("guest_questions", id, { ...question, status });
}

export async function listRsvps(nightId: string) {
  const people = await allPeople();
  const byId = new Map(people.map((person) => [person.id, person]));
  return (await listRecords<RsvpRecord>("rsvps"))
    .filter((rsvp) => rsvp.night_id === nightId)
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map((rsvp) => ({
      id: rsvp.person_id,
      name: byId.get(rsvp.person_id)?.name ?? "",
      email: byId.get(rsvp.person_id)?.email ?? "",
      created_at: rsvp.created_at,
    }));
}

export async function addRsvp(nightId: string, personId: string): Promise<void> {
  const id = `${nightId}__${personId}`;
  const existing = await getRecord<RsvpRecord>("rsvps", id);
  if (existing) return;
  await putRecord<RsvpRecord>("rsvps", id, {
    night_id: nightId,
    person_id: personId,
    created_at: nowIso(),
  });
}

export async function setMemberTier(personId: string, tier: string): Promise<void> {
  const person = await getPerson(personId);
  if (!person) return;
  person.member_tier = tier.trim();
  person.updated_at = nowIso();
  await putRecord("people", person.id, person);
}

export async function setPersonRoles(personId: string, roles: PersonRole[]): Promise<void> {
  const person = await getPerson(personId);
  if (!person) return;
  person.roles = roles;
  person.updated_at = nowIso();
  await putRecord("people", person.id, person);
}

export async function updateNotes(
  table: "people" | "hosts" | "venues" | "nights",
  id: string,
  notes: string,
): Promise<void> {
  if (table === "people") {
    const person = await getPerson(id);
    if (!person) return;
    person.notes = notes;
    person.updated_at = nowIso();
    await putRecord("people", person.id, person);
    return;
  }
  if (table === "hosts") {
    const host = (await allHosts()).find((item) => item.person_id === id);
    if (!host) return;
    await putRecord<HostRecord>("hosts", id, {
      person_id: host.person_id,
      status: host.status,
      regular_night: host.regular_night,
      notes,
    });
    return;
  }
  if (table === "venues") {
    const venue = await getVenue(id);
    if (!venue) return;
    await putRecord("venues", id, { ...venue, notes });
    return;
  }
  const night = await getNightRecord(id);
  if (!night) return;
  await putRecord("nights", id, { ...night, notes });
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
  const id = newId();
  await putRecord<SurveyResponse>("surveys", id, {
    id,
    night_id: input.nightId,
    conversation: input.conversation,
    topic_landed: input.topicLanded,
    come_again: input.comeAgain,
    note: input.note,
    email: input.email,
    created_at: nowIso(),
  });
}

export async function listSurveyResponses(nightId: string): Promise<SurveyResponse[]> {
  return (await listRecords<SurveyResponse>("surveys"))
    .filter((response) => response.night_id === nightId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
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
  const stamp = nowIso();
  const id = newId();
  await putRecord<HostApplication>("host_applications", id, {
    id,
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
    created_at: stamp,
    updated_at: stamp,
  });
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
  const applications = (await listRecords<HostApplication>("host_applications")).sort((a, b) =>
    b.created_at.localeCompare(a.created_at),
  );
  return status ? applications.filter((application) => application.status === status) : applications;
}

export async function updateHostApplication(input: {
  id: string;
  status: ApplicationStatus;
  notes: string;
}): Promise<void> {
  const application = await getRecord<HostApplication>("host_applications", input.id);
  if (!application) return;
  await putRecord("host_applications", input.id, {
    ...application,
    status: input.status,
    notes: input.notes,
    updated_at: nowIso(),
  });
}

export async function addNightRecap(input: {
  nightId: string;
  headcount: number;
  howItWent: string;
  anythingToFix: string;
}): Promise<void> {
  const id = newId();
  await putRecord<NightRecap>("recaps", id, {
    id,
    night_id: input.nightId,
    headcount: input.headcount,
    how_it_went: input.howItWent,
    anything_to_fix: input.anythingToFix,
    created_at: nowIso(),
  });
  const night = await getNightRecord(input.nightId);
  if (night) {
    await putRecord("nights", night.id, { ...night, attendance_count: input.headcount });
  }
}

export async function listNightRecaps(nightId: string): Promise<NightRecap[]> {
  return (await listRecords<NightRecap>("recaps"))
    .filter((recap) => recap.night_id === nightId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}
