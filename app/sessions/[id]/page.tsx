import Link from "next/link";
import { notFound } from "next/navigation";
import { DateBlock } from "@/components/DateBlock";
import { HostChip } from "@/components/HostChip";
import { PublicShell } from "@/components/PublicShell";
import { RsvpForm } from "@/components/RsvpForm";
import { TopicVideo } from "@/components/TopicVideo";
import { VenueLine } from "@/components/VenueLine";
import { isAdmin } from "@/lib/auth";
import { formatNightWhen, formatRsvpSessionLine, nightHours } from "@/lib/format";
import { isPublicNight } from "@/lib/cities";
import { getHostByPersonId } from "@/lib/host-public";
import { getNight, listTopicItems } from "@/lib/queries";
import { getSignedIn } from "@/lib/session";
import { rsvpCounts } from "@/lib/rsvp-lifecycle";
import { deckPath, nightPath } from "@/lib/slugs";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const night = await getNight(id);
  if (!night || !isPublicNight(night)) return { title: "Session" };
  return {
    title: night.title,
    description: night.concept || night.title,
    alternates: { canonical: nightPath(night) },
    openGraph: {
      title: night.title,
      description: night.concept || night.title,
      url: nightPath(night),
    },
  };
}

export default async function NightPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const night = await getNight(id);
  if (!night || !isPublicNight(night)) notFound();
  const admin = await isAdmin();
  const signedIn = await getSignedIn();
  const counts = await rsvpCounts(night.id).catch(() => ({ going: 0, waitlist: 0, capacity: night.capacity }));
  const questions = night.topic_id
    ? (await listTopicItems(night.topic_id))
        .filter((item) => item.kind === "question")
        .slice(0, 3)
    : [];
  const host = await getHostByPersonId(night.host_person_id);
  const assignedHost = Boolean(signedIn && night.host_person_id && signedIn.person.id === night.host_person_id);
  const hostChip = host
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
    : null;
  const rsvpSessionLine = formatRsvpSessionLine({
    startsAt: night.starts_at,
    city: night.city,
    title: night.title,
    venueName: night.venue_name,
  });

  return (
    <PublicShell>
      <section className="topic-hero">
        <div className="wrap topic-hero-inner">
          <div className="topic-hero-copy">
            <DateBlock iso={night.starts_at} city={night.city} />
            <div>
              <p className="topic-when">{formatNightWhen(night.starts_at, night.city)}</p>
              <h1>{night.title}</h1>
            </div>
          </div>
          <TopicVideo
            youtubeUrl={night.youtube_url}
            title={night.title}
            videoTitle={night.video_title}
            channelName={night.channel_name}
            duration={night.duration}
          />
        </div>
      </section>

      <section className="band">
        <div className="wrap topic-layout">
          <div className="topic-main">
            {night.concept ? <p className="lede measure">{night.concept}</p> : null}
            {questions.length > 0 ? (
              <div className="topic-questions">
                <h2>Questions we&apos;ll talk about</h2>
                <ul>
                  {questions.map((question) => (
                    <li key={question.id}>{question.body}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            <p className="host-launch">
              <Link href={deckPath(night)}>Preview the slideshow</Link>
              {admin || assignedHost ? (
                <>
                  {" "}
                  <Link
                    className="button"
                    href={
                      admin
                        ? deckPath(night)
                        : `${deckPath(night)}?k=${encodeURIComponent(night.host_key)}`
                    }
                  >
                    Start slideshow
                  </Link>
                </>
              ) : null}
            </p>
          </div>

          <aside className="topic-aside">
            <div className="detail-block">
              <h2>This session</h2>
              <dl>
                <div>
                  <dt>Venue</dt>
                  <dd>
                    <VenueLine
                      venueName={night.venue_name}
                      city={night.city}
                      venueTbc={night.venue_tbc}
                    />
                  </dd>
                </div>
                <div>
                  <dt>Area</dt>
                  <dd>{night.city}</dd>
                </div>
                <div>
                  <dt>Time</dt>
                  <dd>{nightHours(night.starts_at, night.city)}</dd>
                </div>
                <div>
                  <dt>Price</dt>
                  <dd>$10 at the door. Members get 2 free sessions a month.</dd>
                </div>
                <div>
                  <dt>Host</dt>
                  <dd>
                    <HostChip host={hostChip} hostedBy={false} />
                  </dd>
                </div>
              </dl>
            </div>

            {night.ticket_url ? (
              <div className="rsvp-card" id="rsvp">
                <h2>RSVP</h2>
                <p className="rsvp-session">{rsvpSessionLine}</p>
                <p>
                  <a className="button" href={night.ticket_url}>
                    Tickets and RSVP
                  </a>
                </p>
              </div>
            ) : (
              <div className="rsvp-card" id="rsvp">
                <h2>RSVP</h2>
                <p className="rsvp-session">{rsvpSessionLine}</p>
                <p>Leave a name and email so the host has a rough count.</p>
                <RsvpForm
                  nightId={night.id}
                  full={counts.going >= counts.capacity}
                  name={signedIn?.person.name ?? ""}
                  email={signedIn?.email ?? ""}
                  signedIn={Boolean(signedIn)}
                  host={hostChip}
                />
              </div>
            )}
          </aside>
        </div>
      </section>
    </PublicShell>
  );
}
