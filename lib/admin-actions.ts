"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdmin } from "./auth";
import { fromDatetimeLocal } from "./format";
import { newId } from "./ids";
import {
  blankNightRecord,
  deleteNightRecord,
  deletePersonRecord,
  deleteTopicItemRecord,
  deleteTopicRecord,
  deleteVenueRecord,
  addNightRecap,
  getNight,
  getNightRecord,
  getTopic,
  getVenue,
  importMembers,
  listTopicItems,
  saveMember,
  saveNightRecord,
  setNightHost,
  saveTopicItem,
  saveTopicRecord,
  saveVenueRecord,
  setMemberTier,
  setPersonRoles,
  updateHostApplication,
  updateNotes,
  upsertHost,
  upsertPerson,
} from "./queries";
import { adminNightPath, adminTopicPath, slugify } from "./slugs";
import type { Topic, TopicItem } from "./types";
import { listNightRoster, sendRsvpEmail, setRsvpStatus } from "./rsvp-lifecycle";
import { requireSupabase } from "./db";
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
  const capacityRaw = String(formData.get("capacity") ?? "").trim();
  if (ticketUrl && !isSafeHttpUrl(ticketUrl)) {
    redirect(`${adminNightPath(existing)}?error=url`);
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
    capacity: capacityRaw === "" ? existing.capacity || 25 : Math.max(1, Number(capacityRaw) || 25),
  });
  revalidatePath("/admin/sessions");
  revalidatePath("/sessions");
  revalidatePath("/");
  const saved = (await getNightRecord(id)) ?? { id, slug: existing.slug };
  if (saved.slug) revalidatePath(`/sessions/${saved.slug}`);
  redirect(adminNightPath(saved));
}

export async function saveTopic(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "") || newId();
  const current = await getTopic(id);
  const youtubeUrl = String(formData.get("youtube_url") ?? "").trim();
  if (youtubeUrl && !isSafeHttpUrl(youtubeUrl)) {
    redirect(`/admin/topics/${current?.slug || id}?error=url`);
  }
  const topic: Topic = {
    id,
    slug: current?.slug ?? "",
    title: String(formData.get("title") ?? "").trim(),
    video_url: youtubeUrl,
    youtube_url: youtubeUrl,
    video_title: String(formData.get("video_title") ?? "").trim(),
    channel_name: String(formData.get("channel_name") ?? "").trim(),
    duration: String(formData.get("duration") ?? "").trim(),
    video_placeholder: youtubeUrl === "",
    concept: String(formData.get("concept") ?? "").trim(),
    host_tips: String(formData.get("host_tips") ?? ""),
    proposed: formData.get("proposed") === "on",
    new_proposal: formData.get("new_proposal") === "on",
  };
  await saveTopicRecord(topic);
  revalidatePath("/admin/topics");
  revalidatePath("/sessions");
  const saved = (await getTopic(id)) ?? topic;
  redirect(adminTopicPath(saved));
}

export async function deleteTopic(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (id) await deleteTopicRecord(id);
  revalidatePath("/admin/topics");
  redirect("/admin/topics");
}

export async function addTopicItem(formData: FormData) {
  await requireAdmin();
  const topicId = String(formData.get("topic_id") ?? "");
  const items = await listTopicItems(topicId);
  const item: TopicItem = {
    id: newId(),
    topic_id: topicId,
    position: items.length + 1,
    kind: "question",
    body: String(formData.get("body") ?? "").trim(),
    poll_kind: null,
    poll_options: "[]",
  };
  if (item.body) await saveTopicItem(item);
  revalidatePath(`/admin/topics/${topicId}`);
}

export async function deleteTopicItem(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const topicId = String(formData.get("topic_id") ?? "");
  if (id) await deleteTopicItemRecord(id);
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
  await saveTopicItem({ ...a, position: b.position });
  await saveTopicItem({ ...b, position: a.position });
  revalidatePath(`/admin/topics/${topicId}`);
}

export async function deleteNight(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (id) await deleteNightRecord(id);
  revalidatePath("/admin/sessions");
  redirect("/admin/sessions");
}

export async function deleteVenue(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (id) await deleteVenueRecord(id);
  revalidatePath("/admin/venues");
  redirect("/admin/venues");
}

export async function deletePerson(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (id) await deletePersonRecord(id);
  revalidatePath("/admin/people");
  redirect("/admin/people");
}

export async function addMember(formData: FormData) {
  await requireAdmin();
  await saveMember({
    email: String(formData.get("email") ?? ""),
    name: String(formData.get("name") ?? ""),
    plan: String(formData.get("plan") ?? "monthly") === "yearly" ? "yearly" : "monthly",
    status: "active",
  });
  revalidatePath("/admin/people");
}

export async function importMemberCsv(formData: FormData) {
  await requireAdmin();
  const raw = String(formData.get("csv") ?? "");
  const emails = raw
    .split(/[\s,;]+/)
    .map((part) => part.trim())
    .filter((part) => part.includes("@"));
  await importMembers(emails, String(formData.get("plan") ?? "monthly") === "yearly" ? "yearly" : "monthly");
  revalidatePath("/admin/people");
}

export async function updateAdminRsvp(formData: FormData) {
  await requireAdmin();
  const nightId = String(formData.get("nightId") ?? "");
  const personId = String(formData.get("personId") ?? "");
  const status = String(formData.get("status") ?? "");
  if (["going", "waitlist", "canceled", "attended", "no_show"].includes(status)) {
    await setRsvpStatus(nightId, personId, status as "going" | "waitlist" | "canceled" | "attended" | "no_show");
  }
  revalidatePath("/admin/sessions");
}

export async function resendAdminRsvp(formData: FormData) {
  await requireAdmin();
  const nightId = String(formData.get("nightId") ?? "");
  const personId = String(formData.get("personId") ?? "");
  const night = await getNight(nightId);
  const roster = night ? await listNightRoster(nightId) : [];
  const guest = roster.find((row) => row.person_id === personId);
  if (night && guest) await sendRsvpEmail(night, guest, "confirmation");
  revalidatePath("/admin/sessions");
}

export async function emailGoingGuests(formData: FormData) {
  await requireAdmin();
  const nightId = String(formData.get("nightId") ?? "");
  const night = await getNight(nightId);
  if (!night) return;
  const subject = String(formData.get("subject") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const roster = await listNightRoster(nightId);
  for (const guest of roster.filter((row) => row.status === "going")) {
    await sendRsvpEmail(night, guest, "admin_blast", { subject, body });
  }
  revalidatePath("/admin/sessions");
}

export async function saveHostRecap(formData: FormData) {
  const nightId = String(formData.get("nightId") ?? "");
  const hostKey = String(formData.get("hostKey") ?? "");
  const night = await getNight(nightId);
  if (!night || night.host_key !== hostKey) redirect("/host");
  const headcount = Number(formData.get("headcount"));
  const howItWent = String(formData.get("howItWent") ?? "").trim();
  if (!Number.isInteger(headcount) || headcount < 0 || !howItWent) {
    redirect(`/host/n/${night.slug || night.id}?k=${encodeURIComponent(hostKey)}`);
  }
  await addNightRecap({ nightId: night.id, headcount, howItWent, anythingToFix: "" });
  redirect(`/host/n/${night.slug || night.id}?k=${encodeURIComponent(hostKey)}`);
}

export async function assignNightHost(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const hostPersonId = String(formData.get("host_person_id") ?? "") || null;
  if (!id) redirect("/admin/sessions?error=host");
  let saved: { slug: string } | null = null;
  try {
    saved = await setNightHost(id, hostPersonId);
  } catch {
    redirect("/admin/sessions?error=host");
  }
  if (!saved) redirect("/admin/sessions?error=host");
  revalidatePath("/admin/sessions");
  revalidatePath("/sessions");
  revalidatePath("/");
  if (saved.slug) revalidatePath(`/sessions/${saved.slug}`);
  redirect("/admin/sessions");
}

export async function saveCandidate(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "new");
  const notes = String(formData.get("notes") ?? "");
  if (!id) return;
  const { error } = await requireSupabase()
    .from("host_candidates")
    .update({ status, notes, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/candidates");
}

export async function hireCandidate(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const { data, error } = await requireSupabase().from("host_candidates").select("*").eq("id", id).maybeSingle();
  if (error || !data) throw new Error(error?.message ?? "Candidate not found.");
  const person = await upsertPerson({
    name: String(data.name),
    email: String(data.email),
    city: "San Diego",
    role: "host",
  });
  await upsertHost({ personId: person.id, status: "active", notes: String(data.notes ?? "") });
  const slug = slugify(String(data.name)) || person.id;
  const updated = await requireSupabase()
    .from("hosts")
    .update({ slug, neighborhood: String(data.neighborhood ?? ""), updated_at: new Date().toISOString() })
    .eq("person_id", person.id);
  if (updated.error) throw new Error(updated.error.message);
  await requireSupabase()
    .from("host_candidates")
    .update({ status: "hired", updated_at: new Date().toISOString() })
    .eq("id", id);
  revalidatePath("/admin/candidates");
  revalidatePath("/admin/hosts");
}

export async function saveHostProfile(formData: FormData) {
  await requireAdmin();
  const personId = String(formData.get("personId") ?? "");
  if (!personId) return;
  const { error } = await requireSupabase()
    .from("hosts")
    .update({
      slug: String(formData.get("slug") ?? "").trim(),
      photo_url: String(formData.get("photo_url") ?? "").trim(),
      bio: String(formData.get("bio") ?? "").trim(),
      why_host: String(formData.get("why_host") ?? "").trim(),
      favorite_topic: String(formData.get("favorite_topic") ?? "").trim(),
      neighborhood: String(formData.get("neighborhood") ?? "").trim(),
      intro_video_url: String(formData.get("intro_video_url") ?? "").trim(),
      venmo: String(formData.get("venmo") ?? "").trim(),
      cash_app: String(formData.get("cash_app") ?? "").trim(),
      paypal: String(formData.get("paypal") ?? "").trim(),
      updated_at: new Date().toISOString(),
    })
    .eq("person_id", personId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/hosts");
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
