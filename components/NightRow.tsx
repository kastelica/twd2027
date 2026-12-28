import Link from "next/link";
import { DateBlock } from "@/components/DateBlock";
import { HostChip, type HostChipData } from "@/components/HostChip";
import { SessionHow } from "@/components/SessionHow";
import { TopicStill } from "@/components/TopicStill";
import { VenueLine } from "@/components/VenueLine";
import { nightPath } from "@/lib/slugs";
import type { Night } from "@/lib/types";

export function NightRow({
  night,
  questions = [],
  showStill = false,
  host = null,
}: {
  night: Night;
  questions?: string[];
  showStill?: boolean;
  host?: HostChipData | null;
}) {
  const nightHref = nightPath(night);
  const rsvpHref = night.ticket_url || `${nightHref}#rsvp`;

  return (
    <li className="night-row">
      <div className="night-row-link">
        <Link className="night-row-date" href={nightHref}>
          <DateBlock iso={night.starts_at} city={night.city} />
        </Link>
        <div className={showStill ? "night-row-body" : undefined}>
          <div className="night-row-copy">
            <Link className="night-title" href={nightHref}>
              {night.title}
            </Link>
            <VenueLine
              venueName={night.venue_name}
              city={night.city}
              venueTbc={night.venue_tbc}
            />
            <p className="night-host">
              <HostChip host={host} />
            </p>
            <SessionHow
              inset
              concept={night.concept}
              questions={questions}
              youtubeUrl={night.youtube_url}
              duration={night.duration}
              startsAt={night.starts_at}
              city={night.city}
              sessionHref={nightHref}
              rsvpHref={rsvpHref}
              ticketUrl={night.ticket_url}
            />
          </div>
          {showStill ? (
            <Link className="night-row-still" href={nightHref}>
              <TopicStill
                url={night.youtube_url}
                placeholder={!night.youtube_url}
                title={night.title}
              />
            </Link>
          ) : null}
        </div>
      </div>
    </li>
  );
}
