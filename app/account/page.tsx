import { redirect } from "next/navigation";
import { AccountPanel } from "@/components/AccountPanel";
import { PublicShell } from "@/components/PublicShell";
import { loadAccount } from "@/lib/account";
import { getHostByPersonId, hostDashboard } from "@/lib/host-public";
import { getSignedIn } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const signedIn = await getSignedIn();
  if (!signedIn) redirect("/login");
  const account = await loadAccount(signedIn);
  const withHosts = async (rows: typeof account.nights.upcoming) =>
    Promise.all(
      rows.map(async (row) => {
        const host = await getHostByPersonId(row.host_person_id);
        return {
          ...row,
          host: host
            ? {
                slug: host.slug,
                display_name: host.display_name,
                photo_url: host.photo_url,
                bio: host.bio,
                why_host: host.why_host,
                neighborhood: host.neighborhood,
                rating_avg: host.rating_avg,
                rating_count: host.rating_count,
              }
            : null,
        };
      }),
    );
  const upcoming = await withHosts(account.nights.upcoming);
  const past = await withHosts(account.nights.past);
  const dash = signedIn.isHost ? await hostDashboard(signedIn.person.id) : null;
  return (
    <PublicShell>
      <section className="band band-ink">
        <div className="wrap wrap-narrow stack">
          <h1>My account</h1>
        </div>
      </section>
      <section className="band">
        <div className="wrap wrap-narrow">
          <AccountPanel
            name={signedIn.person.name}
            email={signedIn.email}
            member={account.membership.member}
            plan={account.membership.plan}
            freeLeft={account.membership.freeLeft}
            upcoming={upcoming}
            past={past}
            hosting={account.hosting}
            dashboard={
              dash
                ? {
                    monthCount: dash.monthCount,
                    payEstimate: dash.payEstimate,
                    rating: dash.host?.rating_avg
                      ? `${dash.host.rating_avg} from ${dash.host.rating_count}`
                      : "shows after 5 ratings",
                    tipTaps: dash.tipTaps,
                    comments: dash.comments.map((row) => ({
                      rating: Number(row.rating),
                      comment: String(row.comment),
                      created_at: String(row.created_at),
                    })),
                  }
                : null
            }
            isAdmin={signedIn.isAdmin}
          />
        </div>
      </section>
    </PublicShell>
  );
}
