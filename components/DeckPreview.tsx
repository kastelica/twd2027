"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DeckChrome, useDeckChromeVisible } from "@/components/DeckChrome";
import { DeckSlideView } from "@/components/DeckSlideView";
import type { LiveSlide } from "@/lib/types";

export function DeckPreview({
  sessionHref,
  slides,
  stillUrl,
  hostName,
  surveyQrDataUrl,
  tipQrDataUrl,
}: {
  sessionHref: string;
  slides: LiveSlide[];
  stillUrl: string;
  hostName: string;
  surveyQrDataUrl: string;
  tipQrDataUrl: string;
}) {
  const [index, setIndex] = useState(0);
  const [overlay, setOverlay] = useState(true);
  const hideTimer = useRef<number | null>(null);
  const touchX = useRef<number | null>(null);
  const touchOnVideo = useRef(false);
  const chromeVisible = useDeckChromeVisible();
  const slide = slides[index] ?? slides[0];
  const slideCount = slides.length;

  const showOverlay = useCallback(() => {
    setOverlay(true);
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setOverlay(false), 2800);
  }, []);

  const go = useCallback(
    (delta: number) => {
      setIndex((current) => Math.min(Math.max(current + delta, 0), Math.max(slideCount - 1, 0)));
      showOverlay();
    },
    [showOverlay, slideCount],
  );

  useEffect(() => {
    showOverlay();
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target?.closest("button, a, iframe, input, textarea, .video-embed")) return;
      if (event.key === "ArrowRight" || event.key === " " || event.key === "PageDown") {
        event.preventDefault();
        go(1);
      }
      if (event.key === "ArrowLeft" || event.key === "PageUp") {
        event.preventDefault();
        go(-1);
      }
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousemove", showOverlay);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousemove", showOverlay);
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
    };
  }, [go, showOverlay]);

  if (!slide) {
    return (
      <div className="deck">
        <DeckChrome sessionHref={sessionHref} visible explain />
        <div className="deck-stage">
          <p>This slideshow is not ready yet.</p>
        </div>
      </div>
    );
  }

  const progress = slideCount === 0 ? 0 : ((index + 1) / slideCount) * 100;

  return (
    <div
      className={`deck${slide.kind === "video" ? " deck-video-slide" : ""}`}
      onClick={(event) => {
        const target = event.target as HTMLElement;
        if (target.closest("button, a, iframe, .video-embed")) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        go(event.clientX - bounds.left < bounds.width * 0.28 ? -1 : 1);
      }}
      onTouchStart={(event) => {
        const target = event.target as HTMLElement;
        touchOnVideo.current = Boolean(target.closest(".video-embed, iframe, button, a"));
        touchX.current = event.changedTouches[0]?.clientX ?? null;
        showOverlay();
      }}
      onTouchEnd={(event) => {
        const start = touchX.current;
        const end = event.changedTouches[0]?.clientX;
        const onVideo = touchOnVideo.current;
        touchX.current = null;
        touchOnVideo.current = false;
        if (onVideo || start == null || end == null) return;
        const delta = end - start;
        if (Math.abs(delta) < 40) return;
        go(delta < 0 ? 1 : -1);
      }}
    >
      <DeckChrome sessionHref={sessionHref} visible={chromeVisible || overlay} explain />
      <div className="deck-backdrop" aria-hidden="true">
        {stillUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={stillUrl} alt="" />
        ) : (
          <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice">
            <rect width="640" height="360" fill="#2a1216" />
            <circle cx="470" cy="78" r="70" fill="#7a2e3a" />
            <circle cx="140" cy="260" r="110" fill="#3d1c22" />
          </svg>
        )}
      </div>
      <div className="deck-shade" />
      <div className="deck-progress" style={{ width: `${progress}%` }} />

      <div className="deck-stage">
        <div className="deck-slide" key={`${slide.kind}-${index}`}>
          <DeckSlideView
            slide={slide}
            hostName={hostName}
            surveyQr={surveyQrDataUrl}
            tipQrDataUrl={tipQrDataUrl}
          />
        </div>
      </div>

      <div className={`deck-overlay${overlay ? " is-visible" : ""}`}>
        <button type="button" onClick={() => go(-1)}>
          Previous
        </button>
        <span>
          {index + 1} / {slideCount}
        </span>
        <button type="button" onClick={() => go(1)}>
          Next
        </button>
      </div>
    </div>
  );
}
