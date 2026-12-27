"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdmin } from "./auth";
import { fromDatetimeLocal } from "./format";
import { newGuestCode, newHostKey, newId } from "./ids";
import {
  getTopic,
  listTopicItems,
  setMemberTier,
  setPersonRoles,
  updateHostApplication,
  updateNotes,
  upsertHost,
} from "./queries";
import { isSafeHttpUrl, setSetting } from "./settings";
import { sql } from "./db";
import type { ApplicationStatus, HostStatus, PersonRole } from "./types";
import { APPLICATION_STATUSES, HOST_STATUSES, PERSON_ROLES } from "./types";

async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

export async function savePersonNotes(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  await updateNotes("people", id, String(formData.get("notes") ?? ""));
  const roles = PERSON_ROLES.filter((role) => formData.get(`role_${role}`) === "on");
  await setPersonRoles(id, roles as PersonRole[]);
  await setMemberTier(id, String(formData.get("member_tier") ?? ""));
  revalidatePath("/admin/people");
  redirect(`/admin/people/${id}`);
}

export async function saveHost(formData: FormData) {
  await requireAdmin();
  const personId = String(formData.get("person_id") ?? "");
  const status = String(formData.get("status") ?? "applied") as HostStatus;
  if (!HOST_STATUSES.includes(status)) return;
  await upsertHost({
    personId,
    status,
    regularNight: String(formData.get("regular_night") ?? ""),
    notes: String(formData.get("notes") ?? ""),
  });
  revalidatePath("/admin/hosts");
}

export async function saveHostApplication(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "new") as ApplicationStatus;
  if (!id || !APPLICATION_STATUSES.includes(status)) return;
  await updateHostApplication({
    id,
    status,
    notes: String(formData.get("notes") ?? ""),
  });
  revalidatePath("/admin/hosts");
}

export async function saveVenue(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "") || newId();
  const quiet = String(formData.get("quiet_enough") ?? "");
  const wifi = String(formData.get("has_wifi") ?? "");
  await sql(
    `insert into venues (
        id, name, city, contact_name, contact_email, contact_phone, notes,
        quiet_enough, has_wifi, is_example, updated_at
      ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10, now())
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
        updated_at = now()`,
    [
      id,
      String(formData.get("name") ?? "").trim(),
      String(formData.get("city") ?? "").trim() || "San Diego",
      String(formData.get("contact_name") ?? "").trim(),
      String(formData.get("contact_email") ?? "").trim(),
      String(formData.get("contact_phone") ?? "").trim(),
      String(formData.get("notes") ?? ""),
      quiet === "" ? null : quiet === "yes",
      wifi === "" ? null : wifi === "yes",
      formData.get("is_example") === "on",
    ],
  );
  revalidatePath("/admin/venues");
  redirect("/admin/venues");
}

export async function saveNight(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "") || newId();
  const existing = await sql<{ guest_code: string; host_key: string }>(
    "select guest_code, host_key from nights where id = $1",
    [id],
  );
  const guest = existing[0]?.guest_code ?? newGuestCode();
  const hostKey = existing[0]?.host_key ?? newHostKey();
  const attendanceRaw = String(formData.get("attendance_count") ?? "").trim();
  const ticketUrl = String(formData.get("ticket_url") ?? "").trim();
  if (ticketUrl && !isSafeHttpUrl(ticketUrl)) {
    redirect(`/admin/nights/${id}?error=url`);
  }
  const city = String(formData.get("city") ?? "").trim() || "San Diego";
  const topicId = String(formData.get("topic_id") ?? "") || null;
  const topic = topicId ? await getTopic(topicId) : null;
  const title = topic?.title || String(formData.get("title") ?? "").trim();
  await sql(
    `insert into nights (
        id, city, venue_id, host_person_id, topic_id, starts_at, title,
        attendance_count, notes, is_example, is_trial, venue_tbc, guest_code, host_key, ticket_url, updated_at
      ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15, now())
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
        updated_at = now()`,
    [
      id,
      city,
      String(formData.get("venue_id") ?? "") || null,
      String(formData.get("host_person_id") ?? "") || null,
      topicId,
      fromDatetimeLocal(String(formData.get("starts_at") ?? ""), city),
      title,
      attendanceRaw === "" ? null : Number(attendanceRaw),
      String(formData.get("notes") ?? ""),
      formData.get("is_example") === "on",
      formData.get("is_trial") === "on",
      formData.get("venue_tbc") === "on",
      guest,
      hostKey,
      ticketUrl,
    ],
  );
  await sql(
    "insert into live_sessions (night_id, slide_index) values ($1, 0) on conflict do nothing",
    [id],
  );
  revalidatePath("/admin/nights");
  revalidatePath("/nights");
  redirect(`/admin/nights/${id}`);
}

export async function saveTopic(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "") || newId();
  const youtubeUrl = String(formData.get("youtube_url") ?? formData.get("video_url") ?? "").trim();
  if (youtubeUrl && !isSafeHttpUrl(youtubeUrl)) {
    redirect(`/admin/topics/${id}?error=url`);
  }
  const title = String(formData.get("title") ?? "").trim();
  const placeholder = youtubeUrl === "";
  await sql(
    `insert into topics (
        id, title, video_url, youtube_url, video_title, channel_name, duration,
        video_placeholder, concept, host_tips, proposed, new_proposal, updated_at
      )
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12, now())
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
       updated_at = now()`,
    [
      id,
      title,
      youtubeUrl,
      youtubeUrl,
      String(formData.get("video_title") ?? "").trim(),
      String(formData.get("channel_name") ?? "").trim(),
      String(formData.get("duration") ?? "").trim(),
      placeholder,
      String(formData.get("concept") ?? "").trim(),
      String(formData.get("host_tips") ?? ""),
      formData.get("proposed") === "on",
      formData.get("new_proposal") === "on",
    ],
  );
  await sql(`update nights set title = $2, updated_at = now() where topic_id = $1`, [id, title]);
  revalidatePath("/admin/topics");
  revalidatePath("/nights");
  redirect(`/admin/topics/${id}`);
}

export async function addTopicItem(formData: FormData) {
  await requireAdmin();
  const topicId = String(formData.get("topic_id") ?? "");
  const topic = await getTopic(topicId);
  if (!topic) return;
  const items = await listTopicItems(topicId);
  const kind = String(formData.get("kind") ?? "question") === "poll" ? "poll" : "question";
  const pollKind = String(formData.get("poll_kind") ?? "choice") === "scale" ? "scale" : "choice";
  const options = String(formData.get("poll_options") ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  await sql(
    `insert into topic_items (id, topic_id, position, kind, body, poll_kind, poll_options)
     values ($1,$2,$3,$4,$5,$6,$7)`,
    [
      newId(),
      topicId,
      items.length + 1,
      kind,
      String(formData.get("body") ?? "").trim(),
      kind === "poll" ? pollKind : null,
      JSON.stringify(kind === "poll" && pollKind === "scale" ? ["1", "2", "3", "4", "5"] : options),
    ],
  );
  revalidatePath(`/admin/topics/${topicId}`);
}

export async function deleteTopicItem(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const topicId = String(formData.get("topic_id") ?? "");
  await sql("delete from topic_items where id = $1", [id]);
  revalidatePath(`/admin/topics/${topicId}`);
}

export async function moveTopicItem(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const topicId = String(formData.get("topic_id") ?? "");
  const dir = String(formData.get("dir") ?? "");
  const items = await listTopicItems(topicId);
  const index = items.findIndex((item) => item.id === id);
  const swapWith = dir === "up" ? index - 1 : index + 1;
  if (index < 0 || swapWith < 0 || swapWith >= items.length) return;
  const a = items[index];
  const b = items[swapWith];
  await sql("update topic_items set position = $2 where id = $1", [a.id, b.position]);
  await sql("update topic_items set position = $2 where id = $1", [b.id, a.position]);
  revalidatePath(`/admin/topics/${topicId}`);
}

export async function saveSettings(formData: FormData) {
  await requireAdmin();
  const url = String(formData.get("membership_url") ?? "").trim();
  if (url && !isSafeHttpUrl(url)) {
    redirect("/admin/settings?error=url");
  }
  await setSetting("membership_url", url);
  revalidatePath("/membership");
  revalidatePath("/admin/settings");
}
