import { notFound } from "next/navigation";
import { PublicShell } from "@/components/PublicShell";
import { RsvpForm } from "@/components/RsvpForm";
import { TopicVideo } from "@/components/TopicVideo";
import { formatNightWhen } from "@/lib/format";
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

  return (
    <PublicShell>
      <section className="band">
        <div className="wrap stack">
          <h1>{night.title}</h1>
          {night.topic_proposed ? <p className="muted">Proposed topic</p> : null}
          <TopicVideo
            url={night.video_url}
            placeholder={night.video_placeholder}
            title={night.title}
          />
          {night.concept ? <p>{night.concept}</p> : null}
          <p>{formatNightWhen(night.starts_at, night.city)}</p>
          <p>
            {night.venue_name ?? "Venue to be announced"}
            {night.venue_tbc ? " · venue TBC" : ""}
          </p>
          <p>
            {night.city}
            {" · "}
            {night.host_name ? `hosted by ${night.host_name}` : "Host to be announced"}
          </p>
          <p>
            One topic and its video, then open conversation. Thursday nights run
            7 to 9 PM. Sunday afternoons run 2 to 4 PM.
          </p>
          {night.ticket_url ? (
            <p>
              <a className="button" href={night.ticket_url}>
                Tickets and RSVP
              </a>
            </p>
          ) : (
            <>
              <h2>RSVP</h2>
              <p>Leave a name and email so the host has a rough count.</p>
              <RsvpForm nightId={night.id} />
            </>
          )}
        </div>
      </section>
    </PublicShell>
  );
}
