"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function useDeckChromeVisible(idleMs = 2800) {
  const [visible, setVisible] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    let timer = window.setTimeout(() => setVisible(false), idleMs);
    const show = () => {
      setVisible(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setVisible(false), idleMs);
    };
    const syncFullscreen = () => setFullscreen(Boolean(document.fullscreenElement));
    syncFullscreen();
    window.addEventListener("mousemove", show);
    window.addEventListener("keydown", show);
    window.addEventListener("touchstart", show);
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("mousemove", show);
      window.removeEventListener("keydown", show);
      window.removeEventListener("touchstart", show);
      document.removeEventListener("fullscreenchange", syncFullscreen);
    };
  }, [idleMs]);

  return visible && !fullscreen;
}

export function DeckChrome({
  sessionHref,
  visible,
  explain = false,
}: {
  sessionHref: string;
  visible: boolean;
  explain?: boolean;
}) {
  return (
    <div className={`deck-chrome${visible ? " is-visible" : ""}`}>
      <Link className="deck-back" href={sessionHref}>
        Back to session
      </Link>
      {explain ? (
        <p className="deck-explain">
          This is the slideshow your host puts on the screen at the session. Watch the video
          ahead and come with a take.
        </p>
      ) : null}
    </div>
  );
}
