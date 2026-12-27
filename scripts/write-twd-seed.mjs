import { readFile, writeFile } from "node:fs/promises";

function sqlString(value) {
  if (value === null || value === undefined) return "null";
  if (typeof value === "boolean") return value ? "true" : "false";
  if (typeof value === "number") return String(value);
  return `'${String(value).replaceAll("'", "''")}'`;
}

const cities = JSON.parse(await readFile("data/cities.json", "utf8"));
const venues = JSON.parse(await readFile("data/venues.json", "utf8"));
const topics = JSON.parse(await readFile("data/topics.json", "utf8"));
const nights = JSON.parse(await readFile("data/nights.json", "utf8"));
const people = JSON.parse(await readFile("data/people.json", "utf8"));
const hosts = JSON.parse(await readFile("data/hosts.json", "utf8"));

const lines = [
  "-- Seed current TWD JSON content into schema twd only.",
  "",
];

cities.forEach((name, index) => {
  const id = name.toLowerCase().replaceAll(" ", "-");
  lines.push(
    `insert into twd.cities (id, name, sort_order) values (${sqlString(id)}, ${sqlString(name)}, ${index}) on conflict (id) do update set name = excluded.name, sort_order = excluded.sort_order, updated_at = now();`,
  );
});

for (const person of people) {
  lines.push(
    `insert into twd.people (id, name, email, city, notes, member_tier, created_at, updated_at) values (${sqlString(person.id)}, ${sqlString(person.name)}, ${sqlString(person.email)}, ${sqlString(person.city)}, ${sqlString(person.notes)}, ${sqlString(person.member_tier)}, ${sqlString(person.created_at)}, ${sqlString(person.updated_at)}) on conflict (id) do nothing;`,
  );
  for (const role of person.roles ?? []) {
    lines.push(
      `insert into twd.person_roles (person_id, role) values (${sqlString(person.id)}, ${sqlString(role)}) on conflict do nothing;`,
    );
  }
}

for (const host of hosts) {
  lines.push(
    `insert into twd.hosts (person_id, status, regular_night, notes) values (${sqlString(host.person_id)}, ${sqlString(host.status)}, ${sqlString(host.regular_night)}, ${sqlString(host.notes)}) on conflict (person_id) do nothing;`,
  );
}

for (const venue of venues) {
  lines.push(
    `insert into twd.venues (id, name, city, contact_person_id, contact_name, contact_email, contact_phone, notes, quiet_enough, has_wifi, is_example) values (${sqlString(venue.id)}, ${sqlString(venue.name)}, ${sqlString(venue.city)}, ${sqlString(venue.contact_person_id)}, ${sqlString(venue.contact_name)}, ${sqlString(venue.contact_email)}, ${sqlString(venue.contact_phone)}, ${sqlString(venue.notes)}, ${sqlString(venue.quiet_enough)}, ${sqlString(venue.has_wifi)}, ${sqlString(venue.is_example)}) on conflict (id) do nothing;`,
  );
}

for (const topic of topics) {
  lines.push(
    `insert into twd.topics (id, title, video_url, youtube_url, video_title, channel_name, duration, video_placeholder, concept, host_tips, proposed, new_proposal) values (${sqlString(topic.id)}, ${sqlString(topic.title)}, ${sqlString(topic.video_url)}, ${sqlString(topic.youtube_url)}, ${sqlString(topic.video_title)}, ${sqlString(topic.channel_name)}, ${sqlString(topic.duration)}, ${sqlString(topic.video_placeholder)}, ${sqlString(topic.concept)}, ${sqlString(topic.host_tips)}, ${sqlString(topic.proposed)}, ${sqlString(topic.new_proposal)}) on conflict (id) do nothing;`,
  );
  for (const item of topic.questions ?? []) {
    lines.push(
      `insert into twd.topic_items (id, topic_id, position, kind, body, poll_kind, poll_options) values (${sqlString(item.id)}, ${sqlString(item.topic_id)}, ${item.position}, ${sqlString(item.kind)}, ${sqlString(item.body)}, ${sqlString(item.poll_kind)}, ${sqlString(item.poll_options)}) on conflict (id) do nothing;`,
    );
  }
}

for (const night of nights) {
  lines.push(
    `insert into twd.nights (id, city, venue_id, host_person_id, topic_id, starts_at, title, attendance_count, notes, is_example, is_trial, venue_tbc, guest_code, host_key, ticket_url) values (${sqlString(night.id)}, ${sqlString(night.city)}, ${sqlString(night.venue_id)}, ${sqlString(night.host_person_id)}, ${sqlString(night.topic_id)}, ${sqlString(night.starts_at)}, ${sqlString(night.title)}, ${sqlString(night.attendance_count)}, ${sqlString(night.notes)}, ${sqlString(night.is_example)}, ${sqlString(night.is_trial)}, ${sqlString(night.venue_tbc)}, ${sqlString(night.guest_code)}, ${sqlString(night.host_key)}, ${sqlString(night.ticket_url)}) on conflict (id) do nothing;`,
  );
  lines.push(
    `insert into twd.live_sessions (night_id, slide_index) values (${sqlString(night.id)}, 0) on conflict (night_id) do nothing;`,
  );
}

lines.push(
  "insert into twd.settings (key, value) values ('membership_url', '') on conflict (key) do nothing;",
);

await writeFile("supabase/migrations/20261227220100_twd_seed.sql", `${lines.join("\n")}\n`);
console.log(`wrote seed: ${cities.length} cities, ${topics.length} topics, ${nights.length} nights`);
