import { isGeneratedGuestCode, isGeneratedHostKey, newGuestCode, newHostKey } from "./ids";
import { TOPIC_SEED } from "./topic-seed";

async function db() {
  const mod = await import("./db");
  return { sql: mod.sqlDuringInit, sqlOne: mod.sqlOneDuringInit };
}

const AARON = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1";
const BOB = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2";
const APPLICANT = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3";
const MEMBER = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4";
const VENUE_CONTACT = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5";
const VENUE_SD = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1";
const VENUE_PHX = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2";
const DEMO_NIGHT = "dddddddd-dddd-4ddd-8ddd-ddddddddddd1";
const SCHEDULE_SEED = "night-topics-2027-videos-2";

export async function seedIfEmpty(): Promise<void> {
  const { sqlOne } = await db();
  const row = await sqlOne<{ n: string }>("select count(*)::text as n from people");
  if (!row || Number(row.n) === 0) await seedPeople();
  await ensureScheduleSeed();
  await rotateAccessCodes();
}

async function seedPeople(): Promise<void> {
  const { sql } = await db();
  await sql(
    `insert into people (id, name, email, city, notes) values
      ($1, 'Aaron K', 'aaron@example.twd', 'San Diego', 'Founder.'),
      ($2, 'Bob K', 'bob@example.twd', 'San Diego', 'Co-host and HQ.'),
      ($3, 'Jordan Hale', 'jordan.hale@example.twd', 'San Diego', 'Wants a weeknight in North Park.'),
      ($4, 'Sam Ortiz', 'sam.ortiz@example.twd', 'San Diego', 'Joined the email list.'),
      ($5, 'Riley Chen', 'riley.chen@example.twd', 'San Diego', 'Example venue contact.')`,
    [AARON, BOB, APPLICANT, MEMBER, VENUE_CONTACT],
  );

  await sql(
    `insert into person_roles (person_id, role) values
      ($1, 'host'), ($1, 'member'),
      ($2, 'host'), ($2, 'member'),
      ($3, 'host_applicant'),
      ($4, 'member'),
      ($5, 'venue_contact')`,
    [AARON, BOB, APPLICANT, MEMBER, VENUE_CONTACT],
  );

  await sql(
    `insert into hosts (person_id, status, regular_night, notes) values
      ($1, 'active', 'Thursday evening and Sunday afternoon', 'Runs nights. Aaron K picks the topics.'),
      ($2, 'active', 'HQ / co-host', 'Co-host and HQ.'),
      ($3, 'applied', '', 'Applied through the host form. Example applicant.')`,
    [AARON, BOB, APPLICANT],
  );

  await sql(`update people set member_tier = 'member' where id = $1`, [MEMBER]);
  await sql(
    `insert into app_settings (key, value) values ('membership_url', '')
     on conflict do nothing`,
  );
}

async function ensureScheduleSeed(): Promise<void> {
  const { sqlOne } = await db();
  const marker = await sqlOne<{ value: string }>(
    "select value from app_settings where key = 'schedule_seed'",
  );
  if (marker?.value === SCHEDULE_SEED) return;
  await replaceSchedule();
}

async function replaceSchedule(): Promise<void> {
  const { sql } = await db();
  await sql("delete from nights");
  await sql("delete from topic_items");
  await sql("delete from topics");
  await sql(
    `insert into venues (
        id, name, city, contact_person_id, contact_name, contact_email, notes,
        quiet_enough, has_wifi, is_example
      ) values
      ($1, 'AleSmith Brewing Company (Miramar)', 'San Diego', null, '', '',
        'Venue to ask. Not confirmed.', null, null, false),
      ($2, 'Wren House Brewing (Green Gables)', 'Phoenix', null, '', '',
        'Venue to ask. Not confirmed.', null, null, false)
     on conflict (id) do update set
        name = excluded.name,
        city = excluded.city,
        notes = excluded.notes,
        is_example = false,
        updated_at = now()`,
    [VENUE_SD, VENUE_PHX],
  );

  const topicIds: string[] = [];
  for (const [index, topic] of TOPIC_SEED.entries()) {
    const topicId = `cccccccc-cccc-4ccc-8ccc-${String(index + 1).padStart(12, "0")}`;
    topicIds.push(topicId);
    await sql(
      `insert into topics (
          id, title, video_url, youtube_url, video_title, channel_name, duration,
          video_placeholder, concept, host_tips, proposed, new_proposal
        ) values ($1, $2, $3, $4, $5, $6, $7, false, $8, $9, true, $10)`,
      [
        topicId,
        topic.title,
        topic.youtubeUrl,
        topic.youtubeUrl,
        topic.videoTitle,
        topic.channelName,
        topic.duration,
        topic.concept,
        topic.hostTips,
        topic.newProposal,
      ],
    );
    for (const [position, body] of topic.questions.entries()) {
      await sql(
        `insert into topic_items (id, topic_id, position, kind, body, poll_kind, poll_options)
         values ($1, $2, $3, 'question', $4, null, '[]')`,
        [
          `eeeeeeee-eeee-4eee-8eee-${String(index + 1).padStart(4, "0")}${String(position + 1).padStart(8, "0")}`,
          topicId,
          position + 1,
          body,
        ],
      );
    }
  }

  let nightNumber = 10;
  const addNight = async (input: {
    id?: string;
    city: string;
    venueId: string;
    topicId: string;
    title: string;
    startsAt: string;
    trial: boolean;
  }) => {
    const id =
      input.id ?? `dddddddd-dddd-4ddd-8ddd-${String(nightNumber++).padStart(12, "0")}`;
    await sql(
      `insert into nights (
          id, city, venue_id, host_person_id, topic_id, starts_at, title,
          is_example, is_trial, venue_tbc, guest_code, host_key, notes
        ) values ($1,$2,$3,null,$4,$5,$6,false,$7,true,$8,$9,$10)`,
      [
        id,
        input.city,
        input.venueId,
        input.topicId,
        input.startsAt,
        input.title,
        input.trial,
        newGuestCode(),
        newHostKey(),
        input.trial ? "Private trial night." : "Proposed night. Venue to ask. Host to be announced.",
      ],
    );
    await sql(`insert into live_sessions (night_id, slide_index) values ($1, 0)`, [id]);
  };

  for (const [index, night] of TOPIC_SEED.entries()) {
    const topicId = topicIds[index];
    const demo = night.date === "2027-01-24";
    await addNight({
      id: demo ? DEMO_NIGHT : undefined,
      city: "San Diego",
      venueId: VENUE_SD,
      topicId,
      title: night.title,
      startsAt: localInstant(night.date, night.hour, "San Diego"),
      trial: night.trial,
    });

    if (night.date >= "2027-03-04" && night.date <= "2027-03-28") {
      const phoenixTrial = night.date === "2027-03-04";
      await addNight({
        city: "Phoenix",
        venueId: VENUE_PHX,
        topicId,
        title: night.title,
        startsAt: localInstant(night.date, night.hour, "Phoenix"),
        trial: phoenixTrial,
      });
    }
  }

  await sql(
    `insert into app_settings (key, value) values ('schedule_seed', $1)
     on conflict (key) do update set value = excluded.value, updated_at = now()`,
    [SCHEDULE_SEED],
  );
}

async function rotateAccessCodes(): Promise<void> {
  const { sql } = await db();
  const rows = await sql<{ id: string; guest_code: string; host_key: string }>(
    "select id, guest_code, host_key from nights",
  );
  for (const row of rows) {
    const guest = isGeneratedGuestCode(row.guest_code) ? row.guest_code : newGuestCode();
    const host = isGeneratedHostKey(row.host_key) ? row.host_key : newHostKey();
    if (guest === row.guest_code && host === row.host_key) continue;
    await sql("update nights set guest_code = $2, host_key = $3, updated_at = now() where id = $1", [
      row.id,
      guest,
      host,
    ]);
  }
}

function localInstant(date: string, hour: number, city: string): string {
  const offset = city === "Phoenix" || date >= "2027-03-14" ? "-07:00" : "-08:00";
  return new Date(`${date}T${String(hour).padStart(2, "0")}:00:00${offset}`).toISOString();
}
