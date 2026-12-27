"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import type { LivePayload } from "@/lib/live";

function voterKey(): string {
  const existing = localStorage.getItem("twd_voter");
  if (existing) return existing;
  const next = crypto.randomUUID();
  localStorage.setItem("twd_voter", next);
  return next;
}

export function GuestApp({ nightId, guestCode }: { nightId: string; guestCode: string }) {
  const [live, setLive] = useState<LivePayload | null>(null);
  const [choice, setChoice] = useState("");
  const [status, setStatus] = useState("");
  const [question, setQuestion] = useState("");

  const load = useCallback(async () => {
    const response = await fetch(
      `/api/live/${nightId}?g=${encodeURIComponent(guestCode)}`,
      { cache: "no-store" },
    );
    if (response.ok) setLive((await response.json()) as LivePayload);
  }, [guestCode, nightId]);

  useEffect(() => {
    void load();
    const timer = setInterval(() => void load(), 3000);
    return () => clearInterval(timer);
  }, [load]);

  async function vote(value: string) {
    if (!live || live.slide.kind !== "poll") return;
    setChoice(value);
    await fetch(`/api/live/${nightId}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        action: "vote",
        guestCode,
        slideId: live.slide.id,
        voterKey: voterKey(),
        value,
      }),
    });
    setStatus("Vote saved.");
    void load();
  }

  async function ask(event: FormEvent) {
    event.preventDefault();
    const response = await fetch(`/api/live/${nightId}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "ask", guestCode, body: question }),
    });
    if (response.ok) {
      setQuestion("");
      setStatus("Question sent to the host.");
    } else {
      setStatus("Could not send that.");
    }
  }

  if (!live) return <div className="guest">Loading…</div>;

  const slide = live.slide;

  return (
    <div className="guest">
      <h1>{live.title}</h1>
      {slide.kind === "welcome" ? <p>The night is about to start. Keep this page open.</p> : null}
      {slide.kind === "concept" ? (
        <div>
          <p className="serif">{slide.concept}</p>
          {slide.videoPlaceholder ? (
            <p>Placeholder video. The real YouTube link is not set yet.</p>
          ) : slide.videoUrl ? (
            <p>
              <a href={slide.videoUrl}>Watch the video</a>
            </p>
          ) : null}
        </div>
      ) : null}
      {slide.kind === "question" ? <p className="serif">{slide.body}</p> : null}
      {slide.kind === "cue" ? <p>{slide.body}</p> : null}
      {slide.kind === "close" ? <p>Thanks for coming.</p> : null}
      {slide.kind === "poll" ? (
        <div>
          <p className="serif">{slide.body}</p>
          {slide.pollKind === "scale" ? (
            <div className="scale">
              {slide.options.map((value) => (
                <button
                  key={value}
                  type="button"
                  className={choice === value ? "selected" : ""}
                  onClick={() => void vote(value)}
                >
                  {value}
                </button>
              ))}
            </div>
          ) : (
            slide.options.map((value) => (
              <button
                key={value}
                type="button"
                className={`choice${choice === value ? " selected" : ""}`}
                onClick={() => void vote(value)}
              >
                {value}
              </button>
            ))
          )}
        </div>
      ) : (
        <p>No poll on this slide. You can still send a question.</p>
      )}

      <form className="form-grid" onSubmit={(event) => void ask(event)} style={{ marginTop: "1.5rem" }}>
        <div>
          <label htmlFor="guest-question">Anonymous question for the host</label>
          <textarea
            id="guest-question"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
          />
        </div>
        <div>
          <button type="submit">Send question</button>
        </div>
      </form>
      {status ? <p>{status}</p> : null}
    </div>
  );
}
