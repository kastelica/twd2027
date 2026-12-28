"use client";

import { useState } from "react";
import Link from "next/link";

export type HostChipData = {
  slug: string;
  display_name: string;
  photo_url: string;
  bio: string;
  why_host: string;
  neighborhood: string;
  rating_avg: number | null;
  rating_count: number;
};

export function HostChip({ host }: { host: HostChipData | null }) {
  const [open, setOpen] = useState(false);
  if (!host) return <span>Host announced soon</span>;
  return (
    <>
      <button type="button" className="host-chip" onClick={() => setOpen(true)}>
        {host.photo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={host.photo_url} alt="" />
        ) : (
          <span className="host-chip-fallback">{host.display_name.slice(0, 1)}</span>
        )}
        <span>{host.display_name}</span>
      </button>
      {open ? (
        <div className="host-modal" role="dialog" aria-label={host.display_name}>
          <div className="host-modal-card">
            <p>
              <strong>{host.display_name}</strong>
            </p>
            {host.neighborhood ? <p>{host.neighborhood}</p> : null}
            {host.bio ? <p>{host.bio}</p> : null}
            {host.why_host ? <p>{host.why_host}</p> : null}
            {host.rating_avg ? (
              <p>
                {host.rating_avg} from {host.rating_count} ratings
              </p>
            ) : null}
            <p>
              <Link href={`/hosts/${host.slug}`}>Host profile</Link>
              {" · "}
              <button type="button" className="text-button" onClick={() => setOpen(false)}>
                Close
              </button>
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}
