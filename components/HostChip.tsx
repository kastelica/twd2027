"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { TipSheet } from "@/components/TipSheet";

export type HostChipData = {
  slug: string;
  display_name: string;
  photo_url: string;
  bio: string;
  why_host: string;
  neighborhood: string;
  rating_avg: number | null;
  rating_count: number;
  nights_hosted?: number;
  person_id?: string;
  venmo?: string;
  cash_app?: string;
  paypal?: string;
  upcoming?: { title: string; slug: string }[];
};

export function HostChip({
  host,
  hostedBy = true,
}: {
  host: HostChipData | null;
  hostedBy?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [card, setCard] = useState<HostChipData | null>(host);

  useEffect(() => {
    setCard(host);
  }, [host]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!open || !host?.slug) return;
    void fetch(`/api/hosts/${encodeURIComponent(host.slug)}`)
      .then((response) => response.json())
      .then((body: HostChipData & { error?: string }) => {
        if (!body.error) setCard(body);
      })
      .catch(() => undefined);
  }, [open, host?.slug]);

  if (!host) return <span>Host announced soon</span>;
  const shown = card ?? host;

  return (
    <>
      <span className="host-chip-line">
        {hostedBy ? <span className="host-chip-by">Hosted by</span> : null}
        <button type="button" className="host-chip" onClick={() => setOpen(true)}>
          {shown.photo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shown.photo_url} alt="" />
          ) : (
            <span className="host-chip-fallback">{shown.display_name.slice(0, 1)}</span>
          )}
          <span>{shown.display_name}</span>
        </button>
      </span>
      {open
        ? createPortal(
            <div
              className="host-modal"
              role="dialog"
              aria-modal="true"
              aria-label={shown.display_name}
              onClick={() => setOpen(false)}
            >
              <div className="host-modal-card" onClick={(event) => event.stopPropagation()}>
                <div className="host-modal-head">
                  {shown.photo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={shown.photo_url} alt="" />
                  ) : (
                    <span className="host-modal-initial">{shown.display_name.slice(0, 1)}</span>
                  )}
                  <div>
                    <p className="host-modal-name">{shown.display_name}</p>
                    {shown.neighborhood ? <p>{shown.neighborhood}</p> : null}
                  </div>
                </div>
                {shown.why_host ? <p>{shown.why_host}</p> : null}
                {shown.bio ? <p>{shown.bio}</p> : null}
                <p>
                  {shown.nights_hosted ?? 0} {(shown.nights_hosted ?? 0) === 1 ? "session" : "sessions"} hosted
                  {shown.rating_avg ? ` · ${shown.rating_avg} from ${shown.rating_count} ratings` : ""}
                </p>
                {(shown.upcoming ?? []).length > 0 ? (
                  <ul className="host-modal-nights">
                    {(shown.upcoming ?? []).slice(0, 2).map((night) => (
                      <li key={night.slug}>
                        <Link href={`/sessions/${night.slug}`}>{night.title}</Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No upcoming sessions.</p>
                )}
                <div className="host-modal-actions">
                  {shown.person_id ? (
                    <TipSheet
                      hostId={shown.person_id}
                      venmo={shown.venmo ?? ""}
                      cashApp={shown.cash_app ?? ""}
                      paypal={shown.paypal ?? ""}
                    />
                  ) : null}
                  <Link href={`/hosts/${shown.slug}`}>Full profile</Link>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
