async function db() {
  const mod = await import("./db");
  return { sql: mod.sqlDuringInit, sqlOne: mod.sqlOneDuringInit };
}

const AARON = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1";
const BOB = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2";
const APPLICANT = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3";
const MEMBER = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4";
const VENUE_CONTACT = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5";
const VENUE_NP = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1";
const VENUE_MV = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2";
const VENUE_OB = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3";
const DECK = "cccccccc-cccc-4ccc-8ccc-ccccccccccc1";
const NIGHT_1 = "dddddddd-dddd-4ddd-8ddd-ddddddddddd1";
const NIGHT_2 = "dddddddd-dddd-4ddd-8ddd-ddddddddddd2";
const NIGHT_3 = "dddddddd-dddd-4ddd-8ddd-ddddddddddd3";

export async function seedIfEmpty(): Promise<void> {
  const { sqlOne } = await db();
  const row = await sqlOne<{ n: string }>("select count(*)::text as n from people");
  if (row && Number(row.n) > 0) return;
  await seed();
}

async function seed(): Promise<void> {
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
      ($1, 'active', 'Founder nights', 'Runs nights and builds decks.'),
      ($2, 'active', 'HQ / co-host', 'Co-host and HQ.'),
      ($3, 'applied', '', 'Applied through the host form. Example applicant.')`,
    [AARON, BOB, APPLICANT],
  );

  await sql(
    `insert into venues (
        id, name, city, contact_person_id, contact_name, contact_email, notes,
        quiet_enough, has_wifi, is_example
      ) values
      ($1, 'Example taproom, North Park', 'San Diego', $4, 'Riley Chen', 'riley.chen@example.twd',
        'Placeholder venue for the demo schedule. Not a booked room.', true, true, true),
      ($2, 'Example brewery, Mission Valley', 'San Diego', null, '', '',
        'Placeholder venue for the demo schedule. Not a booked room.', true, true, true),
      ($3, 'Example bar, Ocean Beach', 'San Diego', null, '', '',
        'Placeholder venue. Check noise before using a real room like this.', false, true, true)`,
    [VENUE_NP, VENUE_MV, VENUE_OB, VENUE_CONTACT],
  );

  await sql(
    `insert into decks (id, topic, intro_kind, intro_prompt, host_tips) values
      ($1, 'Why do we put things off?', 'prompt',
        'Think of one thing you have been putting off. You do not have to share it. Just notice what you tell yourself about it.',
        'Keep the first ten minutes light. If the room goes quiet, ask who has a small example, not a life story. Do not turn this into advice-giving. If someone names shame, slow down and let others respond.')`,
    [DECK],
  );

  const slides: Array<{
    id: string;
    position: number;
    kind: string;
    body: string;
    pollKind: string | null;
    options: string;
    minutes: number | null;
  }> = [
    {
      id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1",
      position: 1,
      kind: "question",
      body: "What do you usually put off, and what do you tell yourself about it?",
      pollKind: null,
      options: "[]",
      minutes: null,
    },
    {
      id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee2",
      position: 2,
      kind: "poll",
      body: "When you put something off, what is usually going on?",
      pollKind: "choice",
      options: JSON.stringify([
        "I don't know where to start",
        "I'm worried I'll do it badly",
        "Something else feels more urgent",
        "I just don't want to",
      ]),
      minutes: null,
    },
    {
      id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee3",
      position: 3,
      kind: "question",
      body: "Is putting something off ever the right call?",
      pollKind: null,
      options: "[]",
      minutes: null,
    },
    {
      id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee4",
      position: 4,
      kind: "cue",
      body: "Take a short pause. Get another drink if you want one, then come back.",
      pollKind: null,
      options: "[]",
      minutes: 5,
    },
    {
      id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee5",
      position: 5,
      kind: "question",
      body: "Who or what makes it easier to start?",
      pollKind: null,
      options: "[]",
      minutes: null,
    },
    {
      id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee6",
      position: 6,
      kind: "poll",
      body: "How often does putting something off cost you more than doing it late?",
      pollKind: "scale",
      options: JSON.stringify(["1", "2", "3", "4", "5"]),
      minutes: null,
    },
    {
      id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee7",
      position: 7,
      kind: "question",
      body: "When you finally do the thing, what actually changed?",
      pollKind: null,
      options: "[]",
      minutes: null,
    },
    {
      id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee8",
      position: 8,
      kind: "question",
      body: "What would you try this week if nobody was keeping score?",
      pollKind: null,
      options: "[]",
      minutes: null,
    },
  ];

  for (const slide of slides) {
    await sql(
      `insert into deck_slides (id, deck_id, position, kind, body, poll_kind, poll_options, cue_minutes)
       values ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        slide.id,
        DECK,
        slide.position,
        slide.kind,
        slide.body,
        slide.pollKind,
        slide.options,
        slide.minutes,
      ],
    );
  }

  await sql(
    `insert into nights (
        id, city, venue_id, host_person_id, deck_id, starts_at, title,
        is_example, guest_code, host_key, notes
      ) values
      ($1, 'San Diego', $4, $7, $9, '2027-01-07T03:00:00Z', 'Why do we put things off?',
        true, 'putoff', 'host-putoff-demo', 'Example night for the demo deck.'),
      ($2, 'San Diego', $5, $8, null, '2027-01-10T03:00:00Z', 'What is envy trying to tell you?',
        true, 'envy7', 'host-envy-demo', 'Example night. Deck not built yet.'),
      ($3, 'San Diego', $6, $7, null, '2027-01-14T03:00:00Z', 'Why is it so hard to live in the present?',
        true, 'now14', 'host-now-demo', 'Example night. Deck not built yet.')`,
    [NIGHT_1, NIGHT_2, NIGHT_3, VENUE_NP, VENUE_MV, VENUE_OB, AARON, BOB, DECK],
  );

  await sql(
    `insert into live_sessions (night_id, slide_index) values ($1, 0), ($2, 0), ($3, 0)`,
    [NIGHT_1, NIGHT_2, NIGHT_3],
  );

  await sql(
    `insert into rsvps (night_id, person_id) values ($1, $2)`,
    [NIGHT_1, MEMBER],
  );

  await sql(`update people set member_tier = 'member' where id = $1`, [MEMBER]);
  await sql(
    `insert into app_settings (key, value) values ('membership_url', '')
     on conflict do nothing`,
  );
}
