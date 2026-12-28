"use client";

import { useCallback, useEffect, useState } from "react";
import type { LivePayload } from "@/lib/live";

export function NotesApp({ nightId, hostKey }: { nightId: string; hostKey: string }) {
  const [live, setLive] = useState<LivePayload | null>(null);

  const load = useCallback(async () => {
    const response = await fetch(`/api/live/${nightId}?k=${encodeURIComponent(hostKey)}`, {
      cache: "no-store",
    });
    if (response.ok) setLive((await response.json()) as LivePayload);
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

  if (!live) return <div className="stack">Loading host notes…</div>;

  const slide = live.slide;
  const slideText =
    slide.kind === "video"
      ? slide.videoTitle || slide.topic
      : slide.kind === "host"
        ? slide.displayName
        : slide.kind === "concept"
          ? slide.topic
          : slide.kind === "close"
            ? "Close"
            : slide.body;

  return (
    <div className="stack">
      <h1>Host notes</h1>
      <p>
        Slide {live.slideIndex + 1} of {live.slideCount}: {slideText}
      </p>
      <p>
        <button type="button" className="secondary" onClick={() => void act("back")}>
          Back
        </button>{" "}
        <button type="button" onClick={() => void act("next")}>
          Next
        </button>
      </p>
      {live.hostTips ? (
        <>
          <h2>Tips</h2>
          <p>{live.hostTips}</p>
        </>
      ) : null}
      <h2>Questions from the room</h2>
      {(live.questions ?? []).length === 0 ? <p>None yet.</p> : null}
      <ul className="night-list">
        {(live.questions ?? []).map((question) => (
          <li key={question.id}>
            <p>{question.body}</p>
            <p className="muted">{question.status}</p>
            {question.status === "open" ? (
              <button
                type="button"
                className="secondary"
                onClick={() => void act("question", { id: question.id, status: "done" })}
              >
                Mark done
              </button>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
