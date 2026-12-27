"use client";

import { useCallback, useEffect, useState } from "react";
import QRCode from "qrcode";
import { formatNightShort } from "@/lib/format";
import type { LivePayload } from "@/lib/live";

export function DeckApp({
  nightId,
  hostKey,
  guestCode,
  guestUrl,
  qrDataUrl,
  rewatchPath,
  rewatchUrl,
  videoQrDataUrl,
}: {
  nightId: string;
  hostKey: string;
  guestCode: string;
  guestUrl: string;
  qrDataUrl: string;
  rewatchPath: string;
  rewatchUrl: string;
  videoQrDataUrl: string;
}) {
  const [live, setLive] = useState<LivePayload | null>(null);
  const [error, setError] = useState("");
  const [guestLink, setGuestLink] = useState(guestUrl);
  const [guestQr, setGuestQr] = useState(qrDataUrl);
  const [rewatchLink, setRewatchLink] = useState(rewatchUrl);
  const [rewatchQr, setRewatchQr] = useState(videoQrDataUrl);

  useEffect(() => {
    const origin = window.location.origin;
    const nextGuest = `${origin}/g/${guestCode}`;
    const nextRewatch = rewatchPath.startsWith("http") ? rewatchPath : `${origin}${rewatchPath}`;
    setGuestLink(nextGuest);
    setRewatchLink(nextRewatch);
    void QRCode.toDataURL(nextGuest, { width: 640, margin: 1 }).then(setGuestQr);
    void QRCode.toDataURL(nextRewatch, { width: 640, margin: 1 }).then(setRewatchQr);
  }, [guestCode, rewatchPath]);

  const load = useCallback(async () => {
    const response = await fetch(`/api/live/${nightId}?k=${encodeURIComponent(hostKey)}`, {
      cache: "no-store",
    });
    if (!response.ok) {
      setError("Could not load the deck.");
      return;
    }
    setLive((await response.json()) as LivePayload);
    setError("");
  }, [hostKey, nightId]);

  useEffect(() => {
    void load();
    const timer = setInterval(() => void load(), 3000);
    return () => clearInterval(timer);
  }, [load]);

  async function act(action: string, extra: Record<string, unknown> = {}) {
    const response = await fetch(`/api/live/${nightId}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action, hostKey, ...extra }),
    });
    if (response.ok) setLive((await response.json()) as LivePayload);
  }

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

  return (
    <div className="deck">
      <div className="deck-stage">
        {slide.kind === "welcome" ? (
          <div className="qr-wrap">
            <div>
              <h1>{slide.topic}</h1>
              <p>Scan to vote and send a question. No sign-up.</p>
              <p>{guestLink}</p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={guestQr} alt="QR code for the guest page" />
          </div>
        ) : null}

        {slide.kind === "concept" ? (
          <div className="qr-wrap">
            <div>
              <h1>{slide.topic}</h1>
              <p className="concept">{slide.concept}</p>
              <p>Scan to watch the video on your phone. The room stays quiet.</p>
              {slide.videoPlaceholder ? (
                <p>Placeholder video. The real YouTube link is not set yet.</p>
              ) : null}
              <p>{rewatchLink}</p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={rewatchQr} alt="QR code to rewatch the video" />
          </div>
        ) : null}

        {slide.kind === "question" ? <p className="question">{slide.body}</p> : null}

        {slide.kind === "poll" ? (
          <div>
            <h2>{slide.body}</h2>
            <p>Vote on your phone.</p>
            <div className="bars">
              {(live.poll?.results ?? []).map((row) => {
                const total = live.poll?.total || 0;
                const width = total === 0 ? 0 : Math.round((row.count / total) * 100);
                return (
                  <div className="bar-row" key={row.value}>
                    <div className="bar-label">
                      <span>{slide.pollKind === "scale" ? `${row.value} of 5` : row.value}</span>
                      <span>{row.count}</span>
                    </div>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${width}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {slide.kind === "cue" ? (
          <div>
            <p className="prompt">{slide.body}</p>
            {remaining ? <p>{remaining}</p> : null}
            {slide.minutes ? (
              <p>
                <button type="button" onClick={() => void act("timer", { minutes: slide.minutes })}>
                  Start {slide.minutes} minute timer
                </button>
              </p>
            ) : null}
          </div>
        ) : null}

        {slide.kind === "close" ? (
          <div>
            <h1>Thanks for coming</h1>
            <p>Next nights</p>
            {live.nextNights.length === 0 ? (
              <p>No other nights are on the calendar yet.</p>
            ) : (
              <ul>
                {live.nextNights.map((night) => (
                  <li key={night.id}>
                    {night.title} · {formatNightShort(night.starts_at, night.city)}
                    {night.venue_name ? ` · ${night.venue_name}` : ""}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}
      </div>
      <div className="deck-controls">
        <button type="button" onClick={() => void act("back")}>
          Back
        </button>
        <span>
          {live.slideIndex + 1} / {live.slideCount}
        </span>
        <button type="button" onClick={() => void act("next")}>
          Next
        </button>
      </div>
    </div>
  );
}

function timerLabel(startedAt: string | null, minutes: number | null): string {
  if (!startedAt || !minutes) return "";
  const end = new Date(startedAt).getTime() + minutes * 60_000;
  const left = Math.max(0, end - Date.now());
  const m = Math.floor(left / 60000);
  const s = Math.floor((left % 60000) / 1000);
  return `${m}:${s.toString().padStart(2, "0")} left`;
}
