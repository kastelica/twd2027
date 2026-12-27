import Link from "next/link";
import { DateBlock } from "@/components/DateBlock";
import { TopicStill } from "@/components/TopicStill";
import type { Night } from "@/lib/types";

export function NightRow({
  night,
  showStill = false,
  showVenueCard = false,
}: {
  night: Night;
  showStill?: boolean;
  showVenueCard?: boolean;
}) {
  const venue = night.venue_name ?? "Venue to be announced";
  return (
    <li className="night-row">
      <Link className="night-row-link" href={`/nights/${night.id}`}>
        <DateBlock iso={night.starts_at} city={night.city} />
        <div className={showStill ? "night-row-body" : undefined}>
          <div className="stack">
            <div className="night-title">{night.title}</div>
            {showVenueCard ? (
              <div className="venue-card">
                <strong>{venue}</strong>
                <p className="muted">
                  {night.city}
                  {night.venue_tbc ? " · venue TBC" : ""}
                </p>
              </div>
            ) : (
              <p className="muted">
                {night.city}
                {night.venue_name ? ` · ${night.venue_name}` : ""}
                {night.venue_tbc ? " · venue TBC" : ""}
              </p>
            )}
          </div>
          {showStill ? (
            <TopicStill
              url={night.youtube_url}
              placeholder={!night.youtube_url}
              title={night.title}
            />
          ) : null}
        </div>
      </Link>
    </li>
  );
}
