import Link from "next/link";
import { PublicShell } from "@/components/PublicShell";
import { hostDashboard } from "@/lib/host-public";
import { getNight } from "@/lib/queries";
import { getSignedIn } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function HostDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ k?: string; night?: string }>;
}) {
  const { k, night: nightSlug } = await searchParams;
  const night = nightSlug ? await getNight(nightSlug) : null;
  const signedIn = await getSignedIn();
  const personId =
    night && k && k === night.host_key && night.host_person_id
      ? night.host_person_id
      : signedIn?.isHost
        ? signedIn.person.id
        : null;
  if (!personId) {
    return (
      <PublicShell>
        <section className="band">
          <div className="wrap stack">
            <h1>Host dashboard</h1>
            <p>Log in as the host, or open this from your host night link.</p>
          </div>
        </section>
      </PublicShell>
    );
  }
  const dash = await hostDashboard(personId);
  const host = dash.host;
  const upcoming = dash.upcoming;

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
            {dash.monthCount} nights this month. Estimated pay ${dash.payEstimate}. This is an estimate:
            $50 a night plus 20% of ticket revenue.
          </p>
          <p>
            Rating {host?.rating_avg ? `${host.rating_avg} from ${host.rating_count}` : "shows after 5 ratings"}.
            Tip link taps: {dash.tipTaps}.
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
          {dash.comments.length === 0 ? <p>No comments yet.</p> : null}
          <ul>
            {dash.comments.map((row) => (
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
