import { isAdmin } from "@/lib/auth";
import { listNightRoster } from "@/lib/rsvp-lifecycle";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await isAdmin())) return new Response("Not allowed.", { status: 403 });
  const nightId = new URL(request.url).searchParams.get("night") ?? "";
  const rows = nightId ? await listNightRoster(nightId) : [];
  const csv = [
    "name,email,status,member_free,created_at",
    ...rows.map((row) =>
      [row.name, row.email, row.status, row.member_free ? "yes" : "no", row.created_at]
        .map((value) => `"${String(value).replaceAll('"', '""')}"`)
        .join(","),
    ),
  ].join("\n");
  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": "attachment; filename=rsvps.csv",
    },
  });
}
