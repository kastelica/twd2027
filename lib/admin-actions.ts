"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdmin } from "./auth";
import { fromDatetimeLocal } from "./format";
import { newId } from "./ids";
import {
  blankNightRecord,
  getNightRecord,
  getTopic,
  getVenue,
  saveNightRecord,
  saveVenueRecord,
  setMemberTier,
  setPersonRoles,
  updateHostApplication,
  updateNotes,
  upsertHost,
} from "./queries";
import { isSafeHttpUrl, setSetting } from "./settings";
import type { ApplicationStatus, HostStatus, PersonRole, Venue } from "./types";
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
  const existing = await getVenue(id);
  const venue: Venue = {
    id,
    name: String(formData.get("name") ?? "").trim(),
    city: String(formData.get("city") ?? "").trim() || "San Diego",
    contact_person_id: existing?.contact_person_id ?? null,
    contact_name: String(formData.get("contact_name") ?? "").trim(),
    contact_email: String(formData.get("contact_email") ?? "").trim(),
    contact_phone: String(formData.get("contact_phone") ?? "").trim(),
    notes: String(formData.get("notes") ?? ""),
    quiet_enough: quiet === "" ? null : quiet === "yes",
    has_wifi: wifi === "" ? null : wifi === "yes",
    is_example: formData.get("is_example") === "on",
  };
  await saveVenueRecord(venue);
  revalidatePath("/admin/venues");
  redirect("/admin/venues");
}

export async function saveNight(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "") || newId();
  const existing = (await getNightRecord(id)) ?? blankNightRecord(id);
  const attendanceRaw = String(formData.get("attendance_count") ?? "").trim();
  const ticketUrl = String(formData.get("ticket_url") ?? "").trim();
  if (ticketUrl && !isSafeHttpUrl(ticketUrl)) {
    redirect(`/admin/nights/${id}?error=url`);
  }
  const city = String(formData.get("city") ?? "").trim() || "San Diego";
  const topicId = String(formData.get("topic_id") ?? "") || null;
  const topic = topicId ? await getTopic(topicId) : null;
  const title = topic?.title || String(formData.get("title") ?? "").trim();
  await saveNightRecord({
    ...existing,
    id,
    city,
    venue_id: String(formData.get("venue_id") ?? "") || null,
    host_person_id: String(formData.get("host_person_id") ?? "") || null,
    topic_id: topicId,
    starts_at: fromDatetimeLocal(String(formData.get("starts_at") ?? ""), city),
    title,
    attendance_count: attendanceRaw === "" ? existing.attendance_count : Number(attendanceRaw),
    notes: String(formData.get("notes") ?? ""),
    is_example: formData.get("is_example") === "on",
    is_trial: formData.get("is_trial") === "on",
    venue_tbc: formData.get("venue_tbc") === "on",
    ticket_url: ticketUrl,
  });
  revalidatePath("/admin/nights");
  revalidatePath("/nights");
  redirect(`/admin/nights/${id}`);
}

export async function saveTopic(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  redirect(id ? `/admin/topics/${id}` : "/admin/topics");
}

export async function addTopicItem(formData: FormData) {
  await requireAdmin();
  const topicId = String(formData.get("topic_id") ?? "");
  redirect(topicId ? `/admin/topics/${topicId}` : "/admin/topics");
}

export async function deleteTopicItem(formData: FormData) {
  await requireAdmin();
  const topicId = String(formData.get("topic_id") ?? "");
  redirect(topicId ? `/admin/topics/${topicId}` : "/admin/topics");
}

export async function moveTopicItem(formData: FormData) {
  await requireAdmin();
  const topicId = String(formData.get("topic_id") ?? "");
  redirect(topicId ? `/admin/topics/${topicId}` : "/admin/topics");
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
