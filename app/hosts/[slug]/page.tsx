import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/PublicShell";
import { TipSheet } from "@/components/TipSheet";
import { getHostBySlug, hostPastTopics, hostUpcomingNights, nightsTogether } from "@/lib/host-public";
import { getSignedIn } from "@/lib/session";
import { youtubeId } from "@/lib/youtube";

export const dynamic = "force-dynamic";

export default async function HostProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const host = await getHostBySlug(slug);
  if (!host) notFound();
  const [upcoming, past] = await Promise.all([
    hostUpcomingNights(host.person_id),
    hostPastTopics(host.person_id),
  ]);
  const video = host.intro_video_url ? youtubeId(host.intro_video_url) : null;
  const signedIn = await getSignedIn();
  const together = signedIn ? await nightsTogether(signedIn.person.id, host.person_id) : 0;

  return (
    <PublicShell>
      <section className="band">
        <div className="wrap stack">
          <h1>{host.display_name}</h1>
          {host.neighborhood ? <p className="lede">{host.neighborhood}</p> : null}
        </div>
      </section>
      <section className="band">
        <div className="wrap stack measure">
          {host.photo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="host-photo" src={host.photo_url} alt="" />
          ) : (
            <span className="host-profile-initial">{host.display_name.slice(0, 1)}</span>
          )}
          {host.bio ? <p>{host.bio}</p> : null}
          {host.why_host ? <p>{host.why_host}</p> : null}
          {host.favorite_topic ? <p>Favorite past topic: {host.favorite_topic}</p> : null}
          <p>
            {host.nights_hosted} {host.nights_hosted === 1 ? "session" : "sessions"} hosted
            {host.rating_avg ? ` · ${host.rating_avg} from ${host.rating_count} ratings` : ""}
          </p>
          {signedIn && together > 0 ? (
            <p>
              You have been to {together} of {host.display_name}&apos;s {together === 1 ? "session" : "sessions"}.
            </p>
          ) : null}
          {video ? (
            <div className="video-frame">
              <iframe
                src={`https://www.youtube.com/embed/${video}`}
                title={`${host.display_name} intro`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : null}
          <TipSheet
            hostId={host.person_id}
            venmo={host.venmo}
            cashApp={host.cash_app}
            paypal={host.paypal}
          />
          <h2>Upcoming sessions</h2>
          {upcoming.length === 0 ? <p>No upcoming sessions.</p> : null}
          <ul>
            {upcoming.map((night) => (
              <li key={String(night.id)}>
                <Link href={`/sessions/${night.slug || night.id}`}>{String(night.title)}</Link>
              </li>
            ))}
          </ul>
          <h2>Past topics</h2>
          {past.length === 0 ? <p>No past topics yet.</p> : null}
          <ul>
            {past.map((night) => (
              <li key={String(night.id)}>
                <Link href={`/sessions/${night.slug || night.id}`}>{String(night.title)}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </PublicShell>
  );
}
