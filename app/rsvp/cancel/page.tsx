import { PublicShell } from "@/components/PublicShell";
import { cancelRsvp } from "@/lib/rsvp-lifecycle";
import { readCancelToken } from "@/lib/rsvp-token";
import { nightPath } from "@/lib/slugs";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function CancelRsvpPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const parsed = token ? readCancelToken(token) : null;
  const night = parsed ? await cancelRsvp(parsed.nightId, parsed.personId) : null;

  return (
    <PublicShell>
      <section className="band band-ink">
        <div className="wrap stack">
          <h1>{night ? "RSVP canceled" : "That cancel link did not work"}</h1>
          <p className="lede measure">
            {night
              ? "You are off the list for this night."
              : "Use the cancel link from your confirmation email."}
          </p>
          {night ? (
            <p>
              <Link href={nightPath(night)}>Back to the night</Link>
            </p>
          ) : null}
        </div>
      </section>
    </PublicShell>
  );
}
