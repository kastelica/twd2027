import Link from "next/link";
import { notFound } from "next/navigation";
import { DateBlock } from "@/components/DateBlock";
import { PublicShell } from "@/components/PublicShell";
import { RsvpForm } from "@/components/RsvpForm";
import { TopicVideo } from "@/components/TopicVideo";
import { isAdmin } from "@/lib/auth";
import { getNight } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function NightPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const night = await getNight(id);
  if (!night || night.is_trial) notFound();
  const admin = await isAdmin();

  return (
    <PublicShell>
      <section className="night-video-band">
        <div className="wrap">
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
        <div className="wrap stack">
          <div className="night-meta">
            <DateBlock iso={night.starts_at} city={night.city} />
            <div className="stack">
              <h1>{night.title}</h1>
              {night.topic_proposed ? <p className="muted">Proposed topic</p> : null}
              {night.concept ? <p className="lede">{night.concept}</p> : null}
              <div className="venue-card">
                <strong>{night.venue_name ?? "Venue to be announced"}</strong>
                <p className="muted">
                  {night.city}
                  {night.venue_tbc ? " · venue TBC" : ""}
                  {" · "}
                  {night.host_name ? `hosted by ${night.host_name}` : "Host to be announced"}
                </p>
              </div>
              <p className="measure">
                One topic and its video, then open conversation. Thursday nights
                run 7 to 9 PM. Sunday afternoons run 2 to 4 PM.
              </p>
              {admin ? (
                <p className="host-launch">
                  <Link className="button" href={`/deck/${night.id}`}>
                    Start slideshow
                  </Link>
                </p>
              ) : null}
            </div>
          </div>
          {night.ticket_url ? (
            <p>
              <a className="button" href={night.ticket_url}>
                Tickets and RSVP
              </a>
            </p>
          ) : (
            <div className="stack">
              <h2>RSVP</h2>
              <p>Leave a name and email so the host has a rough count.</p>
              <RsvpForm nightId={night.id} />
            </div>
          )}
        </div>
      </section>
    </PublicShell>
  );
}
