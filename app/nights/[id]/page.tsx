import { notFound } from "next/navigation";
import { PublicShell } from "@/components/PublicShell";
import { RsvpForm } from "@/components/RsvpForm";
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
          <p>{formatNightWhen(night.starts_at, night.city)}</p>
          <p>
            {night.venue_name ?? "Venue to be announced"}
            {night.venue_tbc ? " · venue TBC" : ""}
          </p>
          <p>
            {night.city}
            {night.host_name ? ` · hosted by ${night.host_name}` : ""}
          </p>
          <p>
            One topic, a short video or prompt, then about 90 minutes of open
            conversation.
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
