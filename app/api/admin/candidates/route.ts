import { isAdmin } from "@/lib/auth";
import { requireSupabase } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return new Response("Not allowed.", { status: 403 });
  const { data, error } = await requireSupabase().from("host_candidates").select("*").order("created_at");
  if (error) return new Response(error.message, { status: 500 });
  const header = "name,email,phone,neighborhood,thu_evenings,sun_afternoons,status,heard_about,created_at";
  const lines = (data ?? []).map((row) =>
    [row.name, row.email, row.phone, row.neighborhood, row.thu_evenings, row.sun_afternoons, row.status, row.heard_about, row.created_at]
      .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
      .join(","),
  );
  return new Response([header, ...lines].join("\n"), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": "attachment; filename=host-candidates.csv",
    },
  });
}
