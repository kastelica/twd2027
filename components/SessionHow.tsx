"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { formatNightWhen } from "@/lib/format";

export function SessionHow({
  concept,
  questions = [],
  youtubeUrl,
  duration,
  startsAt,
  city,
  sessionHref,
  rsvpHref,
  ticketUrl,
  inset = false,
  showRsvp = true,
}: {
  concept?: string | null;
  questions?: string[];
  youtubeUrl?: string | null;
  duration?: string | null;
  startsAt: string;
  city: string;
  sessionHref: string;
  rsvpHref?: string;
  ticketUrl?: string | null;
  inset?: boolean;
  showRsvp?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className={inset ? "night-more-block is-inset" : "night-more-block"}>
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
            {concept ? <p>{concept}</p> : null}
            {questions.length > 0 ? (
              <ul>
                {questions.slice(0, 3).map((question) => (
                  <li key={question}>{question}</li>
                ))}
              </ul>
            ) : null}
            <p>
              {youtubeUrl ? (
                <>
                  Watch the short video first (
                  <a href={youtubeUrl}>{duration ? duration : "video"}</a>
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
              {formatNightWhen(startsAt, city)}. $10 at the door. Members get 2
              free sessions a month. Anyone curious can come. No prep needed
              beyond the video.
            </p>
            <p className="night-more-links">
              <Link href={sessionHref}>See the session</Link>
              {showRsvp && rsvpHref ? (
                ticketUrl ? (
                  <a className="night-more-rsvp" href={rsvpHref}>
                    RSVP
                  </a>
                ) : (
                  <Link className="night-more-rsvp" href={rsvpHref}>
                    RSVP
                  </Link>
                )
              ) : null}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
