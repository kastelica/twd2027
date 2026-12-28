import { getNight } from "@/lib/queries";
import { nightEndIso } from "@/lib/rsvp-lifecycle";
import { absoluteUrl } from "@/lib/site";
import { nightPath } from "@/lib/slugs";

export const dynamic = "force-dynamic";

function stamp(iso: string): string {
  return new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

export async function GET(request: Request) {
  const nightId = new URL(request.url).searchParams.get("night") ?? "";
  const night = nightId ? await getNight(nightId) : null;
  if (!night) return new Response("Session not found.", { status: 404 });
  const location = [night.venue_name, night.city].filter(Boolean).join(", ");
  const body = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Thinking While Drinking//RSVP//EN",
    "BEGIN:VEVENT",
    `UID:${night.id}@thinkingwhiledrinking.org`,
    `DTSTAMP:${stamp(new Date().toISOString())}`,
    `DTSTART:${stamp(night.starts_at)}`,
    `DTEND:${stamp(nightEndIso(night))}`,
    `SUMMARY:${night.title}`,
    `LOCATION:${location}`,
    `DESCRIPTION:${night.host_name ? `Your host is ${night.host_name}.` : "Host announced soon."} ${absoluteUrl(nightPath(night))}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
  return new Response(body, {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": `attachment; filename="${night.slug || night.id}.ics"`,
    },
  });
}
