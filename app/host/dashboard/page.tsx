import Link from "next/link";
import { PublicShell } from "@/components/PublicShell";
import { requireSupabase } from "@/lib/db";
import { getHostByPersonId, hostUpcomingNights } from "@/lib/host-public";
import { getNight } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HostDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ k?: string; night?: string }>;
}) {
  const { k, night: nightSlug } = await searchParams;
  const night = nightSlug ? await getNight(nightSlug) : null;
  if (!night || !k || k !== night.host_key || !night.host_person_id) {
    return (
      <PublicShell>
        <section className="band">
          <div className="wrap stack">
            <h1>Host dashboard</h1>
            <p>Open this from your host night link.</p>
          </div>
        </section>
      </PublicShell>
    );
  }
  const host = await getHostByPersonId(night.host_person_id);
  const upcoming = await hostUpcomingNights(night.host_person_id);
  const monthStart = new Date();
  monthStart.setUTCDate(1);
  const monthNights = upcoming.filter((row) => new Date(String(row.starts_at)) >= monthStart);
  const tips = await requireSupabase()
    .from("tip_clicks")
    .select("id", { count: "exact", head: true })
    .eq("host_person_id", night.host_person_id);
  const comments = await requireSupabase()
    .from("host_ratings")
    .select("comment, rating, created_at")
    .eq("host_person_id", night.host_person_id)
    .neq("comment", "")
    .order("created_at", { ascending: false })
    .limit(8);
  const estimate = monthNights.length * 50;

  return (
    <PublicShell>
      <section className="band band-ink">
        <div className="wrap stack">
          <h1>{host?.display_name ?? "Host"}</h1>
        </div>
      </section>
      <section className="band">
        <div className="wrap stack measure">
          <p>
            {monthNights.length} nights this month. Estimated pay ${estimate} plus 20% of net ticket
            revenue. This is an estimate.
          </p>
          <p>
            Rating {host?.rating_avg ? `${host.rating_avg} from ${host.rating_count}` : "shows after 5 ratings"}.
            Tip link taps: {tips.count ?? 0}.
          </p>
          <h2>Upcoming nights</h2>
          <ul>
            {upcoming.map((row) => (
              <li key={String(row.id)}>
                {String(row.title)} ·{" "}
                <Link href={`/host/n/${row.slug || row.id}?k=${encodeURIComponent(String(row.host_key ?? ""))}`}>Roster</Link>
              </li>
            ))}
          </ul>
          <h2>Recent comments</h2>
          {(comments.data ?? []).length === 0 ? <p>No comments yet.</p> : null}
          <ul>
            {(comments.data ?? []).map((row) => (
              <li key={String(row.created_at)}>
                {String(row.rating)} · {String(row.comment)}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </PublicShell>
  );
}
