import { timeZoneForCity } from "./format";

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

export function topicSlug(title: string): string {
  return slugify(title) || "topic";
}

export function nightSlug(input: { city: string; starts_at: string; title: string }): string {
  const date = new Date(input.starts_at);
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: timeZoneForCity(input.city),
      month: "numeric",
      day: "numeric",
    })
      .formatToParts(date)
      .map((part) => [part.type, part.value]),
  );
  const month = MONTHS[Number(parts.month) - 1] ?? "jan";
  const day = String(Number(parts.day));
  const title = slugify(input.title) || "session";
  const base = `${month}-${day}-${title}`;
  if (input.city === "San Diego") return base;
  const city = slugify(input.city) || "city";
  return `${city}-${base}`;
}

export function nightPath(night: { slug?: string | null; id: string }, suffix = ""): string {
  const key = night.slug?.trim() || night.id;
  return `/sessions/${key}${suffix}`;
}

export function deckPath(night: { slug?: string | null; id: string }): string {
  return `/deck/${night.slug?.trim() || night.id}`;
}

export function notesPath(night: { slug?: string | null; id: string }): string {
  return `/notes/${night.slug?.trim() || night.id}`;
}

export function adminNightPath(night: { slug?: string | null; id: string }): string {
  return `/admin/sessions/${night.slug?.trim() || night.id}`;
}

export function adminTopicPath(topic: { slug?: string | null; id: string }): string {
  return `/admin/topics/${topic.slug?.trim() || topic.id}`;
}
