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
const DECK = "cccccccc-cccc-4ccc-8ccc-ccccccccccc1";
const NIGHT_1 = "dddddddd-dddd-4ddd-8ddd-ddddddddddd1";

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
      ($1, 'AleSmith Brewing Company (Miramar)', 'San Diego', null, '', '',
        'Venue to ask. Not confirmed.', null, null, false),
      ($2, 'Wren House Brewing (Green Gables, Phoenix)', 'Phoenix', null, '', '',
        'Venue to ask. Not confirmed.', null, null, false)`,
    [VENUE_SD, VENUE_PHX],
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

  const nights: Array<{
    id: string;
    city: string;
    venueId: string;
    hostId: string;
    deckId: string | null;
    startsAt: string;
    title: string;
    trial: boolean;
    guestCode: string;
    hostKey: string;
  }> = [
    {
      id: "dddddddd-dddd-4ddd-8ddd-dddddddddd10",
      city: "San Diego",
      venueId: VENUE_SD,
      hostId: AARON,
      deckId: null,
      startsAt: "2027-01-20T03:00:00Z",
      title: "Why do we put things off?",
      trial: true,
      guestCode: "sdtrial",
      hostKey: "host-sd-trial",
    },
    {
      id: NIGHT_1,
      city: "San Diego",
      venueId: VENUE_SD,
      hostId: AARON,
      deckId: DECK,
      startsAt: "2027-01-27T03:00:00Z",
      title: "Why do we put things off?",
      trial: false,
      guestCode: "putoff",
      hostKey: "host-putoff-demo",
    },
    {
      id: "dddddddd-dddd-4ddd-8ddd-dddddddddd12",
      city: "San Diego",
      venueId: VENUE_SD,
      hostId: BOB,
      deckId: null,
      startsAt: "2027-02-03T03:00:00Z",
      title: "Are we lonelier than we admit?",
      trial: false,
      guestCode: "lonely",
      hostKey: "host-lonely",
    },
    {
      id: "dddddddd-dddd-4ddd-8ddd-dddddddddd13",
      city: "San Diego",
      venueId: VENUE_SD,
      hostId: AARON,
      deckId: null,
      startsAt: "2027-02-10T03:00:00Z",
      title: "Why is it so hard to change our minds?",
      trial: false,
      guestCode: "minds",
      hostKey: "host-minds",
    },
    {
      id: "dddddddd-dddd-4ddd-8ddd-dddddddddd14",
      city: "San Diego",
      venueId: VENUE_SD,
      hostId: BOB,
      deckId: null,
      startsAt: "2027-02-17T03:00:00Z",
      title: "What makes a place feel like home?",
      trial: false,
      guestCode: "homesd",
      hostKey: "host-home-sd",
    },
    {
      id: "dddddddd-dddd-4ddd-8ddd-dddddddddd15",
      city: "San Diego",
      venueId: VENUE_SD,
      hostId: AARON,
      deckId: null,
      startsAt: "2027-02-24T03:00:00Z",
      title: "Which conversations are we avoiding?",
      trial: false,
      guestCode: "avoid",
      hostKey: "host-avoid",
    },
    {
      id: "dddddddd-dddd-4ddd-8ddd-dddddddddd16",
      city: "San Diego",
      venueId: VENUE_SD,
      hostId: BOB,
      deckId: null,
      startsAt: "2027-03-03T03:00:00Z",
      title: "Is being busy a way of hiding?",
      trial: false,
      guestCode: "busy",
      hostKey: "host-busy",
    },
    {
      id: "dddddddd-dddd-4ddd-8ddd-dddddddddd17",
      city: "San Diego",
      venueId: VENUE_SD,
      hostId: AARON,
      deckId: null,
      startsAt: "2027-03-10T03:00:00Z",
      title: "Can you disagree with someone and still belong?",
      trial: false,
      guestCode: "belong",
      hostKey: "host-belong",
    },
    {
      id: "dddddddd-dddd-4ddd-8ddd-dddddddddd18",
      city: "San Diego",
      venueId: VENUE_SD,
      hostId: BOB,
      deckId: null,
      startsAt: "2027-03-17T02:00:00Z",
      title: "What do we owe strangers?",
      trial: false,
      guestCode: "owe",
      hostKey: "host-owe",
    },
    {
      id: "dddddddd-dddd-4ddd-8ddd-dddddddddd20",
      city: "Phoenix",
      venueId: VENUE_PHX,
      hostId: AARON,
      deckId: null,
      startsAt: "2027-02-18T02:00:00Z",
      title: "What makes a place feel like home?",
      trial: true,
      guestCode: "phxtrial",
      hostKey: "host-phx-trial",
    },
    {
      id: "dddddddd-dddd-4ddd-8ddd-dddddddddd21",
      city: "Phoenix",
      venueId: VENUE_PHX,
      hostId: BOB,
      deckId: null,
      startsAt: "2027-02-25T02:00:00Z",
      title: "Why do we put things off?",
      trial: false,
      guestCode: "phxput",
      hostKey: "host-phx-put",
    },
    {
      id: "dddddddd-dddd-4ddd-8ddd-dddddddddd22",
      city: "Phoenix",
      venueId: VENUE_PHX,
      hostId: AARON,
      deckId: null,
      startsAt: "2027-03-04T02:00:00Z",
      title: "Are we lonelier than we admit?",
      trial: false,
      guestCode: "phxlon",
      hostKey: "host-phx-lon",
    },
    {
      id: "dddddddd-dddd-4ddd-8ddd-dddddddddd23",
      city: "Phoenix",
      venueId: VENUE_PHX,
      hostId: BOB,
      deckId: null,
      startsAt: "2027-03-11T02:00:00Z",
      title: "Why is it so hard to change our minds?",
      trial: false,
      guestCode: "phxmin",
      hostKey: "host-phx-min",
    },
    {
      id: "dddddddd-dddd-4ddd-8ddd-dddddddddd24",
      city: "Phoenix",
      venueId: VENUE_PHX,
      hostId: AARON,
      deckId: null,
      startsAt: "2027-03-18T02:00:00Z",
      title: "What makes a place feel like home?",
      trial: false,
      guestCode: "phxhome",
      hostKey: "host-phx-home",
    },
    {
      id: "dddddddd-dddd-4ddd-8ddd-dddddddddd25",
      city: "Phoenix",
      venueId: VENUE_PHX,
      hostId: BOB,
      deckId: null,
      startsAt: "2027-03-25T02:00:00Z",
      title: "Which conversations are we avoiding?",
      trial: false,
      guestCode: "phxavo",
      hostKey: "host-phx-avo",
    },
    {
      id: "dddddddd-dddd-4ddd-8ddd-dddddddddd26",
      city: "Phoenix",
      venueId: VENUE_PHX,
      hostId: AARON,
      deckId: null,
      startsAt: "2027-04-01T02:00:00Z",
      title: "Is being busy a way of hiding?",
      trial: false,
      guestCode: "phxbus",
      hostKey: "host-phx-bus",
    },
  ];

  for (const night of nights) {
    await sql(
      `insert into nights (
          id, city, venue_id, host_person_id, deck_id, starts_at, title,
          is_example, is_trial, venue_tbc, guest_code, host_key, notes
        ) values ($1,$2,$3,$4,$5,$6,$7,false,$8,true,$9,$10,$11)`,
      [
        night.id,
        night.city,
        night.venueId,
        night.hostId,
        night.deckId,
        night.startsAt,
        night.title,
        night.trial,
        night.guestCode,
        night.hostKey,
        night.trial ? "Private trial night." : "Proposed night. Venue to ask.",
      ],
    );
    await sql(`insert into live_sessions (night_id, slide_index) values ($1, 0)`, [
      night.id,
    ]);
  }

  await sql(`update people set member_tier = 'member' where id = $1`, [MEMBER]);
  await sql(
    `insert into app_settings (key, value) values ('membership_url', '')
     on conflict do nothing`,
  );
}
