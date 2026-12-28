"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { TopicVideo } from "@/components/TopicVideo";
import type { LivePayload } from "@/lib/live";

export function DeckApp({
  nightId,
  hostKey,
  topic,
  surveyUrl,
  stillUrl,
  surveyQrDataUrl,
  hostName,
  tipQrDataUrl,
}: {
  nightId: string;
  hostKey: string;
  topic: string;
  surveyUrl: string;
  stillUrl: string;
  surveyQrDataUrl: string;
  hostName: string;
  tipQrDataUrl: string;
}) {
  const [live, setLive] = useState<LivePayload | null>(null);
  const [error, setError] = useState("");
  const [surveyQr, setSurveyQr] = useState(surveyQrDataUrl);
  const [overlay, setOverlay] = useState(true);
  const [hostPrep, setHostPrep] = useState(true);
  const hideTimer = useRef<number | null>(null);
  const touchX = useRef<number | null>(null);
  const touchOnVideo = useRef(false);
  const prepKey = `twd-host-prep-${nightId}`;

  const hostQuery = hostKey ? `?k=${encodeURIComponent(hostKey)}` : "";

  const showOverlay = useCallback(() => {
    setOverlay(true);
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setOverlay(false), 2800);
  }, []);

  const skipHostPrep = useCallback(() => {
    setHostPrep(false);
    try {
      sessionStorage.setItem(prepKey, "skipped");
    } catch {
      // Private mode can block sessionStorage. The slide still skips.
    }
    showOverlay();
  }, [prepKey, showOverlay]);

  useEffect(() => {
    try {
      setHostPrep(sessionStorage.getItem(prepKey) !== "skipped");
    } catch {
      setHostPrep(true);
    }
  }, [prepKey]);

  useEffect(() => {
    void QRCode.toDataURL(surveyUrl, {
      width: 640,
      margin: 1,
      color: { dark: "#241014", light: "#f7f1e6" },
    }).then(setSurveyQr);
  }, [surveyUrl]);

  const load = useCallback(async () => {
    const response = await fetch(`/api/live/${nightId}${hostQuery}`, { cache: "no-store" });
    if (!response.ok) {
      setError("Could not load the deck.");
      return;
    }
    setLive((await response.json()) as LivePayload);
    setError("");
  }, [hostQuery, nightId]);

  const act = useCallback(
    async (action: string, extra: Record<string, unknown> = {}) => {
      const response = await fetch(`/api/live/${nightId}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action, hostKey, ...extra }),
      });
      if (response.ok) setLive((await response.json()) as LivePayload);
    },
    [hostKey, nightId],
  );

  useEffect(() => {
    void load();
    const timer = setInterval(() => void load(), 3000);
    return () => clearInterval(timer);
  }, [load]);

  useEffect(() => {
    showOverlay();
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target?.closest("button, a, iframe, input, textarea, .video-embed")) return;
      if (hostPrep) {
        if (event.key === "ArrowRight" || event.key === " " || event.key === "PageDown" || event.key === "Escape") {
          event.preventDefault();
          skipHostPrep();
        }
        return;
      }
      if (event.key === "ArrowRight" || event.key === " " || event.key === "PageDown") {
        event.preventDefault();
        void act("next");
        showOverlay();
      }
      if (event.key === "ArrowLeft" || event.key === "PageUp") {
        event.preventDefault();
        void act("back");
        showOverlay();
      }
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousemove", showOverlay);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousemove", showOverlay);
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
    };
  }, [act, hostPrep, showOverlay, skipHostPrep]);

  if (!live) {
    return (
      <div className="deck">
        <div className="deck-stage">
          <p>{error || "Loading the deck…"}</p>
        </div>
      </div>
    );
  }

  const slide = live.slide;
  const remaining = timerLabel(live.timer.startedAt, live.timer.minutes);
  const progress = live.slideCount === 0 ? 0 : ((live.slideIndex + 1) / live.slideCount) * 100;
  const timing = live.timing;

  return (
    <div
      className={`deck${slide.kind === "video" && !hostPrep ? " deck-video-slide" : ""}${hostPrep ? " deck-prep-slide" : ""}`}
      onClick={(event) => {
        const target = event.target as HTMLElement;
        if (target.closest("button, a, iframe, .video-embed")) return;
        if (hostPrep) {
          skipHostPrep();
          return;
        }
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX - bounds.left < bounds.width * 0.28) void act("back");
        else void act("next");
        showOverlay();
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
        if (hostPrep) {
          if (delta < 0) skipHostPrep();
          return;
        }
        void act(delta < 0 ? "next" : "back");
      }}
    >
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
        {hostPrep ? (
          <div className="deck-slide deck-prep">
            <h1>Host prep</h1>
            <p className="deck-note">
              {topic}
              {timing ? ` · ${timing.windowLabel}` : ""}
              {timing ? ` · arrive by ${timing.arriveBy}` : ""}
            </p>
            <div className="deck-prep-grid">
              <div>
                <h2>Before guests see the room</h2>
                <ul>
                  <li>Confirm the room, tablet charged, wifi working.</li>
                  <li>Watch the video and read the concept and questions.</li>
                  <li>Table set, tablet stand up, deck open, sign out if needed.</li>
                </ul>
              </div>
              <div>
                <h2>Timing</h2>
                <ul>
                  {(timing?.cues ?? []).map((cue) => (
                    <li key={`${cue.clock}-${cue.label}`}>
                      {cue.clock} · {cue.label}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="deck-note">Skip this when guests are in the room. The video is the first slide they see.</p>
            <p>
              <button type="button" onClick={skipHostPrep}>
                Start the session
              </button>
            </p>
          </div>
        ) : (
          <div className="deck-slide" key={`${slide.kind}-${live.slideIndex}`}>
            {slide.kind === "video" ? (
              <div className="deck-video">
                <>
                  <p className="deck-note">Today&apos;s host: {hostName || "Host announced soon"}</p>
                  <TopicVideo
                    youtubeUrl={slide.youtubeUrl}
                    title={slide.topic}
                    videoTitle={slide.videoTitle}
                    channelName={slide.channelName}
                    duration={slide.duration}
                    variant="deck"
                  />
                </>
              </div>
            ) : null}

            {slide.kind === "concept" ? (
              <p className="pull-quote">{slide.concept}</p>
            ) : null}

            {slide.kind === "question" ? <p className="question">{slide.body}</p> : null}

            {slide.kind === "cue" ? (
              <div>
                <p className="question">{slide.body}</p>
                {remaining ? <p className="deck-note">{remaining}</p> : null}
              </div>
            ) : null}

            {slide.kind === "close" ? (
              <div className="qr-panel">
                <div>
                  <h1>Thanks for coming</h1>
                  <p className="deck-note">
                    A short survey is ready if you want to say how the session went.
                  </p>
                </div>
                <div className="qr-codes">
                  <div className="qr-item">
                    <div className="qr-frame">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={surveyQr} alt="QR code for the survey" />
                    </div>
                    <p className="qr-caption">Survey</p>
                  </div>
                  {tipQrDataUrl ? (
                    <div className="qr-item">
                      <div className="qr-frame">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={tipQrDataUrl} alt="QR code to tip the host" />
                      </div>
                      <p className="qr-caption">Tip your host</p>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        )}
      </div>

      <div className={`deck-overlay${overlay ? " is-visible" : ""}`}>
        <button
          type="button"
          onClick={() => {
            if (hostPrep) return;
            void act("back");
            showOverlay();
          }}
        >
          Previous
        </button>
        <span>
          {hostPrep ? "Prep" : `${live.slideIndex + 1} / ${live.slideCount}`}
        </span>
        <button
          type="button"
          onClick={() => {
            if (hostPrep) {
              skipHostPrep();
              return;
            }
            void act("next");
            showOverlay();
          }}
        >
          {hostPrep ? "Skip" : "Next"}
        </button>
        <button
          type="button"
          onClick={() => {
            setHostPrep(true);
            showOverlay();
          }}
        >
          Host prep
        </button>
        {live.timingCue && !hostPrep ? <span className="deck-cue">{live.timingCue}</span> : null}
        {remaining ? <span>{remaining}</span> : null}
        {slide.kind === "cue" && slide.minutes && !hostPrep ? (
          <button
            type="button"
            onClick={() => {
              void act("timer", { minutes: slide.minutes });
              showOverlay();
            }}
          >
            Timer
          </button>
        ) : null}
      </div>
      <span hidden>{topic}</span>
    </div>
  );
}

function timerLabel(startedAt: string | null, minutes: number | null): string {
  if (!startedAt || !minutes) return "";
  const end = new Date(startedAt).getTime() + minutes * 60_000;
  const left = Math.max(0, end - Date.now());
  const m = Math.floor(left / 60000);
  const s = Math.floor((left % 60000) / 1000);
  return `${m}:${s.toString().padStart(2, "0")}`;
}
