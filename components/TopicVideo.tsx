"use client";

import { useEffect, useState } from "react";
import { youtubeId } from "@/lib/youtube";

export function TopicVideo({
  youtubeUrl,
  title,
  videoTitle,
  channelName,
  duration,
  variant = "page",
}: {
  youtubeUrl: string | null;
  title: string;
  videoTitle?: string | null;
  channelName?: string | null;
  duration?: string | null;
  variant?: "page" | "deck";
}) {
  const [playing, setPlaying] = useState(false);
  const [poster, setPoster] = useState<"maxresdefault" | "hqdefault">("hqdefault");
  const id = youtubeId(youtubeUrl ?? "");
  const frameClass = variant === "deck" ? "video-embed video-embed-deck" : "video-embed";
  const label = videoTitle || title;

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

  if (!id) {
    return (
      <div className={`${frameClass} video-missing`}>
        <p>The video for this topic is not set yet.</p>
      </div>
    );
  }

  return (
    <div className={frameClass}>
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
          title={label}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button
          type="button"
          className="video-play"
          onClick={() => setPlaying(true)}
          aria-label={`Play ${label}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://i.ytimg.com/vi/${id}/${poster}.jpg`} alt="" />
          <span className="video-play-button">Play</span>
        </button>
      )}
      {variant === "page" && (videoTitle || channelName || duration) ? (
        <p className="video-meta">
          {[videoTitle, channelName, duration].filter(Boolean).join(" · ")}
        </p>
      ) : null}
    </div>
  );
}
