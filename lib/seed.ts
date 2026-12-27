import { isGeneratedGuestCode, isGeneratedHostKey, newGuestCode, newHostKey } from "./ids";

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
const SCHEDULE_SEED = "night-topics-2027";

const NIGHTS = [
  { date: "2027-01-21", hour: 19, title: "Why do we put things off?", trial: true, newProposal: false },
  { date: "2027-01-24", hour: 14, title: "Are we lonelier than we admit?", trial: false, newProposal: false },
  { date: "2027-01-28", hour: 19, title: "Why is it so hard to change our minds?", trial: false, newProposal: false },
  { date: "2027-01-31", hour: 14, title: "What makes a place feel like home?", trial: false, newProposal: false },
  { date: "2027-02-04", hour: 19, title: "Which conversations are we avoiding?", trial: false, newProposal: false },
  { date: "2027-02-07", hour: 14, title: "Is being busy a way of hiding?", trial: false, newProposal: false },
  { date: "2027-02-11", hour: 19, title: "Can you disagree with someone and still belong?", trial: false, newProposal: false },
  { date: "2027-02-14", hour: 14, title: "What do we owe strangers?", trial: false, newProposal: false },
  { date: "2027-02-18", hour: 19, title: "What should we forgive, and what shouldn't we?", trial: false, newProposal: false },
  { date: "2027-02-21", hour: 14, title: "How much of who we are do we actually choose?", trial: false, newProposal: false },
  { date: "2027-02-25", hour: 19, title: "What do we want from work besides money?", trial: false, newProposal: true },
  { date: "2027-02-28", hour: 14, title: "Why do we compare ourselves to other people?", trial: false, newProposal: true },
  { date: "2027-03-04", hour: 19, title: "What would we do with more free time?", trial: false, newProposal: true },
  { date: "2027-03-07", hour: 14, title: "Is it ever right to lie to protect someone?", trial: false, newProposal: true },
  { date: "2027-03-11", hour: 19, title: "What do we owe our parents?", trial: false, newProposal: true },
  { date: "2027-03-14", hour: 14, title: "Is the internet making us meaner?", trial: false, newProposal: true },
  { date: "2027-03-18", hour: 19, title: "What makes a friendship last?", trial: false, newProposal: true },
  { date: "2027-03-21", hour: 14, title: "Do we really want honest feedback?", trial: false, newProposal: true },
  { date: "2027-03-25", hour: 19, title: "Is ambition worth what it costs?", trial: false, newProposal: true },
  { date: "2027-03-28", hour: 14, title: "Can money buy happiness after all?", trial: false, newProposal: true },
] as const;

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
  for (const [index, night] of NIGHTS.entries()) {
    const topicId = `cccccccc-cccc-4ccc-8ccc-${String(index + 1).padStart(12, "0")}`;
    topicIds.push(topicId);
    const slug = night.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    await sql(
      `insert into topics (
          id, title, video_url, video_placeholder, concept, host_tips, proposed, new_proposal
        ) values ($1, $2, $3, true, $4, $5, true, $6)`,
      [
        topicId,
        night.title,
        `https://example.invalid/placeholder-video/${slug}`,
        "Placeholder. Replace this with the video's core concept in one or two lines.",
        index < 3
          ? "Example questions only. Replace them with questions from the video."
          : "",
        night.newProposal,
      ],
    );
    const items = topicItems(index);
    for (const [position, item] of items.entries()) {
      await sql(
        `insert into topic_items (id, topic_id, position, kind, body, poll_kind, poll_options)
         values ($1, $2, $3, $4, $5, $6, $7)`,
        [
          `eeeeeeee-eeee-4eee-8eee-${String(index + 1).padStart(4, "0")}${String(position + 1).padStart(8, "0")}`,
          topicId,
          position + 1,
          item.kind,
          item.body,
          item.pollKind,
          item.options,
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

  for (const [index, night] of NIGHTS.entries()) {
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

function topicItems(index: number) {
  if (index === 0) {
    return [
      question("What do you usually put off, and what do you tell yourself about it?"),
      poll("When you put something off, what is usually going on?", [
        "I don't know where to start",
        "I'm worried I'll do it badly",
        "Something else feels more urgent",
        "I just don't want to",
      ]),
      question("Is putting something off ever the right call?"),
      question("Who or what makes it easier to start?"),
      scale("How often does putting something off cost you more than doing it late?"),
      question("When you finally do the thing, what actually changed?"),
      question("What would you try this week if nobody was keeping score?"),
    ];
  }
  if (index === 1) {
    return [
      question("When do you feel most alone, even if other people are around?"),
      poll("How easy is it to say that you feel lonely?", [
        "Easy",
        "Hard",
        "I usually keep it to myself",
      ]),
      question("What makes it easier to tell someone the truth about that?"),
      question("Who do you actually talk to at the end of a day?"),
    ];
  }
  if (index === 2) {
    return [
      question("When did you last change your mind about something that mattered?"),
      poll("What usually makes it hard to change your mind?", [
        "I don't want to be wrong",
        "I need more time",
        "The other person is not listening",
        "I am not sure what I think",
      ]),
      question("What helps you hear a view you disagree with?"),
      question("Is changing your mind a strength or a risk?"),
    ];
  }
  return [];
}

function question(body: string) {
  return { kind: "question", body, pollKind: null, options: "[]" };
}

function poll(body: string, options: string[]) {
  return { kind: "poll", body, pollKind: "choice", options: JSON.stringify(options) };
}

function scale(body: string) {
  return {
    kind: "poll",
    body,
    pollKind: "scale",
    options: JSON.stringify(["1", "2", "3", "4", "5"]),
  };
}

function localInstant(date: string, hour: number, city: string): string {
  const offset = city === "Phoenix" || date >= "2027-03-14" ? "-07:00" : "-08:00";
  return new Date(`${date}T${String(hour).padStart(2, "0")}:00:00${offset}`).toISOString();
}
