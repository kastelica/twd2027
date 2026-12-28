import { formatNightWhen } from "./format";
import { newId, normalizeEmail } from "./ids";
import { sendTwdEmail } from "./mail";
import { getNight, rsvpForMember, upsertPerson } from "./queries";
import { requireSupabase } from "./db";
import { signCancelToken } from "./rsvp-token";
import { absoluteUrl } from "./site";
import { nightPath } from "./slugs";
import type { Night } from "./types";

export type RsvpStatus = "going" | "waitlist" | "canceled" | "attended" | "no_show";
export type EmailType =
  | "confirmation"
  | "reminder"
  | "waitlist_promotion"
  | "cancel"
  | "post_night"
  | "admin_blast";

export type RsvpRecord = {
  night_id: string;
  person_id: string;
  email: string;
  name: string;
  status: RsvpStatus;
  member_free: boolean;
  created_at: string;
  email_updates: boolean;
};

function missingPromiseColumn(message: string): boolean {
  const text = message.toLowerCase();
  return (
    text.includes("pay_at_door") ||
    text.includes("show_up_commit") ||
    text.includes("email_updates")
  );
}

async function saveRsvpPromises(input: {
  nightId: string;
  personId: string;
  payAtDoor: boolean;
  showUp: boolean;
  emailUpdates: boolean;
}): Promise<void> {
  const { error } = await requireSupabase()
    .from("rsvps")
    .update({
      pay_at_door: input.payAtDoor,
      show_up_commit: input.showUp,
      email_updates: input.emailUpdates,
    })
    .eq("night_id", input.nightId)
    .eq("person_id", input.personId);
  if (error && missingPromiseColumn(error.message)) return;
  throwIf(error);
}

function throwIf(error: { message: string } | null): void {
  if (error) throw new Error(error.message);
}

export function nightEndIso(night: Night): string {
  return new Date(new Date(night.starts_at).getTime() + 2 * 60 * 60 * 1000).toISOString();
}

export function mapUrl(night: Night): string {
  const place = [night.venue_name, night.city].filter(Boolean).join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place || night.city)}`;
}

export function cancelUrl(nightId: string, personId: string): string {
  return absoluteUrl(`/rsvp/cancel?token=${encodeURIComponent(signCancelToken(nightId, personId))}`);
}

export function icsUrl(night: Night): string {
  return `/api/rsvp/ics?night=${encodeURIComponent(night.id)}`;
}

async function recordEmail(nightId: string, personId: string, emailType: EmailType): Promise<void> {
  const { error } = await requireSupabase().from("rsvp_emails").insert({
    id: newId(),
    night_id: nightId,
    person_id: personId,
    email_type: emailType,
  });
  if (error && !error.message.toLowerCase().includes("duplicate")) {
    console.error(`twd mail log failed: ${error.message}`);
  }
}

async function alreadySent(nightId: string, personId: string, emailType: EmailType): Promise<boolean> {
  const { data, error } = await requireSupabase()
    .from("rsvp_emails")
    .select("id")
    .eq("night_id", nightId)
    .eq("person_id", personId)
    .eq("email_type", emailType)
    .limit(1);
  throwIf(error);
  return (data?.length ?? 0) > 0;
}

function nightLines(night: Night): string {
  const venue = night.venue_name
    ? `${night.venue_name}${night.venue_tbc ? " (venue to be confirmed)" : ""}`
    : night.city;
  return [
    night.title,
    formatNightWhen(night.starts_at, night.city),
    venue,
    absoluteUrl(nightPath(night)),
    night.host_name ? `Your host is ${night.host_name}.` : "Your host will be announced soon.",
  ].join("\n");
}

export async function sendRsvpEmail(
  night: Night,
  rsvp: { person_id: string; email: string; name: string; status: string; member_free: boolean },
  emailType: EmailType,
  extra?: { subject?: string; body?: string },
): Promise<void> {
  if (emailType === "reminder" || emailType === "post_night") {
    if (await alreadySent(night.id, rsvp.person_id, emailType)) return;
  }
  const cancel = cancelUrl(night.id, rsvp.person_id);
  const survey = absoluteUrl(nightPath(night, "/survey"));
  const video = night.youtube_url || "";
  let subject = night.title;
  let text = "";
  if (emailType === "confirmation") {
    subject = rsvp.status === "waitlist" ? `Waitlist: ${night.title}` : `You are on the list: ${night.title}`;
    text = [
      rsvp.status === "waitlist"
        ? "The session is full. You are on the waitlist."
        : "You are on the list.",
      "",
      nightLines(night),
      "",
      rsvp.member_free
        ? "This session is one of your 2 free member sessions this month."
        : night.ticket_url
          ? `Tickets: ${night.ticket_url}`
          : "Pay $10 at the door unless you are using a member session.",
      video ? `Video: ${video}` : "",
      `Cancel: ${cancel}`,
    ]
      .filter(Boolean)
      .join("\n");
  } else if (emailType === "reminder") {
    subject = `Tomorrow: ${night.title}`;
    text = ["See you tomorrow.", "", nightLines(night), video ? `Video: ${video}` : "", `Cancel: ${cancel}`]
      .filter(Boolean)
      .join("\n");
  } else if (emailType === "waitlist_promotion") {
    subject = `A spot opened: ${night.title}`;
    text = ["A spot opened. You are on the list.", "", nightLines(night), `Cancel: ${cancel}`].join("\n");
  } else if (emailType === "cancel") {
    subject = `Canceled: ${night.title}`;
    text = ["Your RSVP is canceled.", "", nightLines(night)].join("\n");
  } else if (emailType === "post_night") {
    subject = `After the session: ${night.title}`;
    text = ["Thanks for coming.", "", "If you want to say how it went:", survey].join("\n");
  } else {
    subject = extra?.subject?.trim() || night.title;
    text = extra?.body?.trim() || "";
  }
  const result = await sendTwdEmail({ to: rsvp.email, subject, text });
  if (result.sent || result.skipped) {
    await recordEmail(night.id, rsvp.person_id, emailType);
  }
}

async function goingCount(nightId: string): Promise<number> {
  const { data, error } = await requireSupabase()
    .from("rsvps")
    .select("person_id")
    .eq("night_id", nightId)
    .in("status", ["going", "attended"]);
  throwIf(error);
  return data?.length ?? 0;
}

export async function listNightRoster(nightId: string): Promise<RsvpRecord[]> {
  const withPromises = await requireSupabase()
    .from("rsvps")
    .select(
      "night_id, person_id, email, status, member_free, created_at, email_updates, people!rsvps_person_id_fkey ( name )",
    )
    .eq("night_id", nightId)
    .order("created_at");
  const fallback =
    withPromises.error && missingPromiseColumn(withPromises.error.message)
      ? await requireSupabase()
          .from("rsvps")
          .select("night_id, person_id, email, status, member_free, created_at, people!rsvps_person_id_fkey ( name )")
          .eq("night_id", nightId)
          .order("created_at")
      : withPromises;
  throwIf(fallback.error);
  return ((fallback.data ?? []) as Record<string, unknown>[]).map((row) => {
    const person = Array.isArray(row.people) ? row.people[0] : row.people;
    return {
      night_id: String(row.night_id),
      person_id: String(row.person_id),
      email: String(row.email ?? ""),
      name: String((person as { name?: string } | null)?.name ?? ""),
      status: String(row.status ?? "going") as RsvpStatus,
      member_free: Boolean(row.member_free),
      created_at: String(row.created_at ?? ""),
      email_updates: row.email_updates == null ? true : Boolean(row.email_updates),
    };
  });
}

export async function rsvpCounts(nightId: string): Promise<{ going: number; waitlist: number; capacity: number }> {
  const night = await getNight(nightId);
  const roster = await listNightRoster(nightId);
  return {
    going: roster.filter((row) => row.status === "going" || row.status === "attended").length,
    waitlist: roster.filter((row) => row.status === "waitlist").length,
    capacity: night?.capacity ?? 25,
  };
}

export async function submitRsvp(input: {
  nightId: string;
  name: string;
  email: string;
  payAtDoor?: boolean;
  showUp?: boolean;
  emailUpdates?: boolean;
}): Promise<{
  status: RsvpStatus;
  memberFree: boolean;
  paidNight: boolean;
  ticketUrl: string;
  cancelUrl: string;
  resent: boolean;
}> {
  const night = await getNight(input.nightId);
  if (!night || night.is_trial) throw new Error("That session was not found.");
  const email = normalizeEmail(input.email);
  const person = await upsertPerson({ name: input.name, email, city: night.city, role: "guest" });
  const existing = await requireSupabase()
    .from("rsvps")
    .select("status, member_free")
    .eq("night_id", night.id)
    .eq("person_id", person.id)
    .maybeSingle();
  throwIf(existing.error);
  if (existing.data && existing.data.status !== "canceled") {
    await saveRsvpPromises({
      nightId: night.id,
      personId: person.id,
      payAtDoor: Boolean(input.payAtDoor),
      showUp: Boolean(input.showUp),
      emailUpdates: Boolean(input.emailUpdates),
    });
    await sendRsvpEmail(
      night,
      {
        person_id: person.id,
        email,
        name: person.name,
        status: String(existing.data.status),
        member_free: Boolean(existing.data.member_free),
      },
      "confirmation",
    );
    return {
      status: String(existing.data.status) as RsvpStatus,
      memberFree: Boolean(existing.data.member_free),
      paidNight: false,
      ticketUrl: night.ticket_url,
      cancelUrl: cancelUrl(night.id, person.id),
      resent: true,
    };
  }

  const status: "going" | "waitlist" = (await goingCount(night.id)) >= night.capacity ? "waitlist" : "going";
  const membership = await rsvpForMember({
    nightId: night.id,
    personId: person.id,
    email,
    status,
  });
  await saveRsvpPromises({
    nightId: night.id,
    personId: person.id,
    payAtDoor: Boolean(input.payAtDoor),
    showUp: Boolean(input.showUp),
    emailUpdates: Boolean(input.emailUpdates),
  });
  await sendRsvpEmail(
    night,
    {
      person_id: person.id,
      email,
      name: person.name,
      status,
      member_free: membership.memberFree,
    },
    "confirmation",
  );
  return {
    status,
    memberFree: membership.memberFree,
    paidNight: membership.paidNight,
    ticketUrl: membership.ticketUrl || night.ticket_url,
    cancelUrl: cancelUrl(night.id, person.id),
    resent: false,
  };
}

export async function cancelRsvp(nightId: string, personId: string): Promise<Night | null> {
  const night = await getNight(nightId);
  if (!night) return null;
  const current = await requireSupabase()
    .from("rsvps")
    .select("status, email, member_free")
    .eq("night_id", nightId)
    .eq("person_id", personId)
    .maybeSingle();
  throwIf(current.error);
  if (!current.data || current.data.status === "canceled") return night;
  const wasGoing = current.data.status === "going" || current.data.status === "attended";
  const updated = await requireSupabase()
    .from("rsvps")
    .update({ status: "canceled", member_free: false })
    .eq("night_id", nightId)
    .eq("person_id", personId);
  throwIf(updated.error);
  await sendRsvpEmail(
    night,
    {
      person_id: personId,
      email: String(current.data.email ?? ""),
      name: "",
      status: "canceled",
      member_free: false,
    },
    "cancel",
  );
  if (wasGoing) await promoteWaitlist(night);
  return night;
}

async function promoteWaitlist(night: Night): Promise<void> {
  if ((await goingCount(night.id)) >= night.capacity) return;
  const next = await requireSupabase()
    .from("rsvps")
    .select("person_id, email, member_free")
    .eq("night_id", night.id)
    .eq("status", "waitlist")
    .order("created_at")
    .limit(1)
    .maybeSingle();
  throwIf(next.error);
  if (!next.data) return;
  const membership = await rsvpForMember({
    nightId: night.id,
    personId: String(next.data.person_id),
    email: String(next.data.email ?? ""),
    status: "going",
  });
  await sendRsvpEmail(
    night,
    {
      person_id: String(next.data.person_id),
      email: String(next.data.email ?? ""),
      name: "",
      status: "going",
      member_free: membership.memberFree,
    },
    "waitlist_promotion",
  );
}

export async function setRsvpStatus(nightId: string, personId: string, status: RsvpStatus): Promise<void> {
  const night = await getNight(nightId);
  if (!night) throw new Error("That session was not found.");
  const current = await requireSupabase()
    .from("rsvps")
    .select("status")
    .eq("night_id", nightId)
    .eq("person_id", personId)
    .maybeSingle();
  throwIf(current.error);
  const updated = await requireSupabase()
    .from("rsvps")
    .update({ status })
    .eq("night_id", nightId)
    .eq("person_id", personId);
  throwIf(updated.error);
  if ((current.data?.status === "going" || current.data?.status === "attended") && status === "canceled") {
    await promoteWaitlist(night);
  }
}

export async function addWalkIn(nightId: string, name: string, email: string): Promise<void> {
  const night = await getNight(nightId);
  if (!night) throw new Error("That session was not found.");
  const person = await upsertPerson({ name, email, city: night.city, role: "guest" });
  const { error } = await requireSupabase().from("rsvps").upsert(
    {
      night_id: nightId,
      person_id: person.id,
      email: person.email,
      member_free: false,
      status: "attended",
    },
    { onConflict: "night_id,person_id" },
  );
  throwIf(error);
}

export async function listPersonRsvps(personId: string) {
  const { data, error } = await requireSupabase()
    .from("rsvps")
    .select("night_id, status, member_free, created_at")
    .eq("person_id", personId)
    .order("created_at", { ascending: false });
  throwIf(error);
  const rows = data ?? [];
  const nights = await Promise.all(rows.map((row) => getNight(String(row.night_id))));
  return rows.map((row, index) => ({
    night_id: String(row.night_id),
    status: String(row.status ?? "going"),
    member_free: Boolean(row.member_free),
    created_at: String(row.created_at ?? ""),
    title: nights[index]?.title ?? "Session",
    starts_at: nights[index]?.starts_at ?? "",
    slug: nights[index]?.slug ?? "",
    host_person_id: nights[index]?.host_person_id ?? null,
  }));
}

export async function sendDueMail(): Promise<{ reminders: number; postNight: number }> {
  const now = Date.now();
  const { data, error } = await requireSupabase().from("nights").select("id, starts_at");
  throwIf(error);
  let reminders = 0;
  let postNight = 0;
  for (const row of data ?? []) {
    const start = new Date(String(row.starts_at)).getTime();
    const night = await getNight(String(row.id));
    if (!night) continue;
    const roster = (await listNightRoster(night.id)).filter((item) => item.status === "going");
    if (start - now <= 26 * 60 * 60 * 1000 && start - now >= 20 * 60 * 60 * 1000) {
      for (const guest of roster) {
        if (!guest.email_updates) continue;
        if (await alreadySent(night.id, guest.person_id, "reminder")) continue;
        await sendRsvpEmail(night, guest, "reminder");
        reminders += 1;
      }
    }
    const ended = start + 4 * 60 * 60 * 1000;
    if (now >= ended && now <= ended + 36 * 60 * 60 * 1000) {
      const after = (await listNightRoster(night.id)).filter(
        (item) => item.status === "going" || item.status === "attended",
      );
      for (const guest of after) {
        if (!guest.email_updates) continue;
        if (await alreadySent(night.id, guest.person_id, "post_night")) continue;
        await sendRsvpEmail(night, guest, "post_night");
        postNight += 1;
      }
    }
  }
  return { reminders, postNight };
}
