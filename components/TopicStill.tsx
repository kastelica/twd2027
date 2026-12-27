"use client";

import { useEffect, useState } from "react";
import { youtubeId } from "@/lib/youtube";

export function TopicStill({
  url,
  placeholder,
  title,
  hero = false,
}: {
  url: string | null;
  placeholder: boolean | null;
  title: string;
  hero?: boolean;
}) {
  const id = placeholder ? null : youtubeId(url ?? "");
  const className = hero ? "still still-hero" : "still";
  const [poster, setPoster] = useState<"maxresdefault" | "hqdefault">("hqdefault");

  useEffect(() => {
    setPoster("hqdefault");
    if (!id) return;
    let cancelled = false;
    const probe = new Image();
    probe.onload = () => {
      if (!cancelled && probe.naturalWidth >= 200) setPoster("maxresdefault");
    };
    probe.src = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (id) {
    return (
      <div className={className}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`https://i.ytimg.com/vi/${id}/${poster}.jpg`} alt="" />
      </div>
    );
  }

  return (
    <div className={`${className} still-drawn`} aria-hidden={hero ? undefined : true}>
      <svg viewBox="0 0 640 360" role="img" aria-label={title}>
        <rect width="640" height="360" fill="#2a1216" />
        <circle cx="470" cy="78" r="46" fill="#7a2e3a" />
        <circle cx="168" cy="250" r="78" fill="#3d1c22" />
        <path d="M70 292c70-54 150-54 220 0" fill="none" stroke="#c6a15b" strokeWidth="3" />
        <path d="M300 292c54-40 120-40 176 0" fill="none" stroke="#c6a15b" strokeWidth="3" />
        <rect x="292" y="168" width="28" height="78" rx="4" fill="#f3eadc" />
        <rect x="332" y="148" width="28" height="98" rx="4" fill="#e7d3b0" />
        <text x="48" y="78" fill="#f3eadc" fontFamily="Georgia, serif" fontSize="28">
          {title.length > 34 ? `${title.slice(0, 32)}…` : title}
        </text>
      </svg>
    </div>
  );
}
