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
const SCHEDULE_SEED = "thu-sun-2027-topics";

const WEEKS = [
  { thursday: "2027-01-21", title: "Why do we put things off?" },
  { thursday: "2027-01-28", title: "Are we lonelier than we admit?" },
  { thursday: "2027-02-04", title: "Why is it so hard to change our minds?" },
  { thursday: "2027-02-11", title: "What makes a place feel like home?" },
  { thursday: "2027-02-18", title: "Which conversations are we avoiding?" },
  { thursday: "2027-02-25", title: "Is being busy a way of hiding?" },
  { thursday: "2027-03-04", title: "Can you disagree with someone and still belong?" },
  { thursday: "2027-03-11", title: "What do we owe strangers?" },
  { thursday: "2027-03-18", title: "What should we forgive, and what shouldn't we?" },
  { thursday: "2027-03-25", title: "How much of who we are do we actually choose?" },
] as const;

export async function seedIfEmpty(): Promise<void> {
  const { sqlOne } = await db();
  const row = await sqlOne<{ n: string }>("select count(*)::text as n from people");
  if (!row || Number(row.n) === 0) await seedPeople();
  await ensureScheduleSeed();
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
  for (const [index, week] of WEEKS.entries()) {
    const topicId = `cccccccc-cccc-4ccc-8ccc-${String(index + 1).padStart(12, "0")}`;
    topicIds.push(topicId);
    const slug = week.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    await sql(
      `insert into topics (id, title, video_url, video_placeholder, concept, host_tips)
       values ($1, $2, $3, true, $4, $5)`,
      [
        topicId,
        week.title,
        `https://example.invalid/placeholder-video/${slug}`,
        "Placeholder. Replace this with the video's core concept in one or two lines.",
        index === 0
          ? "Keep the first ten minutes light. If the room goes quiet, ask who has a small example, not a life story. Do not turn this into advice-giving."
          : "Questions should come from the video. Keep the room on the topic.",
      ],
    );
    const items = topicItems(index === 0);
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
    hostId: string;
    topicId: string;
    title: string;
    startsAt: string;
    trial: boolean;
    guestCode: string;
    hostKey: string;
  }) => {
    const id =
      input.id ?? `dddddddd-dddd-4ddd-8ddd-${String(nightNumber++).padStart(12, "0")}`;
    await sql(
      `insert into nights (
          id, city, venue_id, host_person_id, topic_id, starts_at, title,
          is_example, is_trial, venue_tbc, guest_code, host_key, notes
        ) values ($1,$2,$3,$4,$5,$6,$7,false,$8,true,$9,$10,$11)`,
      [
        id,
        input.city,
        input.venueId,
        input.hostId,
        input.topicId,
        input.startsAt,
        input.title,
        input.trial,
        input.guestCode,
        input.hostKey,
        input.trial ? "Private trial night." : "Proposed night. Venue to ask.",
      ],
    );
    await sql(`insert into live_sessions (night_id, slide_index) values ($1, 0)`, [id]);
  };

  for (const [index, week] of WEEKS.entries()) {
    const sunday = addDays(week.thursday, 3);
    const topicId = topicIds[index];
    if (week.thursday === "2027-01-21") {
      await addNight({
        city: "San Diego",
        venueId: VENUE_SD,
        hostId: AARON,
        topicId,
        title: week.title,
        startsAt: localInstant(week.thursday, 19, "San Diego"),
        trial: true,
        guestCode: "sdtrial",
        hostKey: "host-sd-trial",
      });
    } else {
      await addNight({
        city: "San Diego",
        venueId: VENUE_SD,
        hostId: index % 2 === 0 ? AARON : BOB,
        topicId,
        title: week.title,
        startsAt: localInstant(week.thursday, 19, "San Diego"),
        trial: false,
        guestCode: `sdthu${index}`,
        hostKey: `host-sd-thu-${index}`,
      });
    }

    if (sunday >= "2027-01-24" && sunday <= "2027-03-28") {
      const demo = sunday === "2027-01-24";
      await addNight({
        id: demo ? DEMO_NIGHT : undefined,
        city: "San Diego",
        venueId: VENUE_SD,
        hostId: BOB,
        topicId,
        title: week.title,
        startsAt: localInstant(sunday, 14, "San Diego"),
        trial: false,
        guestCode: demo ? "putoff" : `sdsun${index}`,
        hostKey: demo ? "host-putoff-demo" : `host-sd-sun-${index}`,
      });
    }
  }

  const phoenixWeeks = WEEKS.filter((week) => week.thursday >= "2027-03-04");
  for (const week of phoenixWeeks) {
    const index = WEEKS.findIndex((item) => item.thursday === week.thursday);
    const sunday = addDays(week.thursday, 3);
    const topicId = topicIds[index];
    if (week.thursday === "2027-03-04") {
      await addNight({
        city: "Phoenix",
        venueId: VENUE_PHX,
        hostId: AARON,
        topicId,
        title: week.title,
        startsAt: localInstant(week.thursday, 19, "Phoenix"),
        trial: true,
        guestCode: "phxtrial",
        hostKey: "host-phx-trial",
      });
    } else if (week.thursday <= "2027-03-25") {
      await addNight({
        city: "Phoenix",
        venueId: VENUE_PHX,
        hostId: BOB,
        topicId,
        title: week.title,
        startsAt: localInstant(week.thursday, 19, "Phoenix"),
        trial: false,
        guestCode: `phxthu${index}`,
        hostKey: `host-phx-thu-${index}`,
      });
    }
    if (sunday >= "2027-03-07" && sunday <= "2027-03-28") {
      await addNight({
        city: "Phoenix",
        venueId: VENUE_PHX,
        hostId: AARON,
        topicId,
        title: week.title,
        startsAt: localInstant(sunday, 14, "Phoenix"),
        trial: false,
        guestCode: `phxsun${index}`,
        hostKey: `host-phx-sun-${index}`,
      });
    }
  }

  await sql(
    `insert into app_settings (key, value) values ('schedule_seed', $1)
     on conflict (key) do update set value = excluded.value, updated_at = now()`,
    [SCHEDULE_SEED],
  );
}

function topicItems(first: boolean) {
  if (first) {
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
  return [
    question(`What in this topic feels closest to your own life?`),
    question(`Where do people usually disagree about this?`),
    poll(`How settled do you feel about this question?`, [
      "Not settled at all",
      "A little settled",
      "Mostly settled",
      "I have changed my mind before",
    ]),
    question(`What would you want someone to understand about your view?`),
    question(`What is one thing from tonight you might sit with this week?`),
  ];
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

function addDays(date: string, days: number): string {
  const next = new Date(`${date}T12:00:00Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

function localInstant(date: string, hour: number, city: string): string {
  const offset = city === "Phoenix" || date >= "2027-03-14" ? "-07:00" : "-08:00";
  return new Date(`${date}T${String(hour).padStart(2, "0")}:00:00${offset}`).toISOString();
}
