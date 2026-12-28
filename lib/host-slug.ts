import { slugify } from "./slugs";

export function publicHostSlug(storedSlug: string | null | undefined, name: string, personId: string): string {
  const stored = String(storedSlug ?? "").trim();
  if (stored) return stored;
  return slugify(name) || personId;
}
