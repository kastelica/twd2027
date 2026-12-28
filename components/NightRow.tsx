"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { DateBlock } from "@/components/DateBlock";
import { HostChip, type HostChipData } from "@/components/HostChip";
import { TopicStill } from "@/components/TopicStill";
import { VenueLine } from "@/components/VenueLine";
import { formatNightWhen } from "@/lib/format";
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
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const nightHref = nightPath(night);
  const rsvpHref = night.ticket_url || `${nightHref}#rsvp`;

  return (
    <li className="night-row">
      <Link className="night-row-link" href={nightHref}>
        <DateBlock iso={night.starts_at} city={night.city} />
        <div className={showStill ? "night-row-body" : undefined}>
          <div className="stack">
            <div className="night-title">{night.title}</div>
            <VenueLine
              venueName={night.venue_name}
              city={night.city}
              venueTbc={night.venue_tbc}
            />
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
      <p className="night-host">
        <HostChip host={host} />
      </p>
      <div className="night-more-bar">
        <button
          type="button"
          className="night-more-toggle"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
        >
          How it works
          <span className={`night-more-chevron${open ? " is-open" : ""}`} aria-hidden="true">
            ▾
          </span>
        </button>
      </div>
      <div
        id={panelId}
        className={`night-more${open ? " is-open" : ""}`}
        aria-hidden={!open}
        inert={!open}
      >
        <div className="night-more-inner">
          <div className="night-more-copy">
            {night.concept ? <p>{night.concept}</p> : null}
            {questions.length > 0 ? (
              <ul>
                {questions.slice(0, 3).map((question) => (
                  <li key={question}>{question}</li>
                ))}
              </ul>
            ) : null}
            <p>
              {night.youtube_url ? (
                <>
                  Watch the short video first (
                  <a href={night.youtube_url}>
                    {night.duration ? night.duration : "video"}
                  </a>
                  ), show up, and expect about 90 minutes of conversation at one
                  table around that one question, with a host keeping it fair.
                </>
              ) : (
                <>
                  The video is not set yet. Show up, and expect about 90 minutes
                  of conversation at one table around that one question, with a
                  host keeping it fair.
                </>
              )}
            </p>
            <p>
              {formatNightWhen(night.starts_at, night.city)}. $10 at the door.
              Members get 2 free sessions a month. Anyone curious can come. No prep
              needed beyond the video.
            </p>
            <p className="night-more-links">
              <Link href={nightHref}>See the session</Link>
              {night.ticket_url ? (
                <a href={rsvpHref}>RSVP</a>
              ) : (
                <Link href={rsvpHref}>RSVP</Link>
              )}
            </p>
          </div>
        </div>
      </div>
    </li>
  );
}
