"use client";

import { FormEvent, useState } from "react";

export function RecapForm({
  nightId,
  hostKey,
}: {
  nightId: string;
  hostKey: string;
}) {
  const [status, setStatus] = useState("");
  const [done, setDone] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("Saving…");
    const response = await fetch("/api/recap", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        nightId,
        hostKey,
        headcount: String(data.get("headcount") ?? ""),
        howItWent: String(data.get("howItWent") ?? ""),
        anythingToFix: String(data.get("anythingToFix") ?? ""),
      }),
    });
    const body = (await response.json()) as { error?: string };
    if (!response.ok) {
      setStatus(body.error ?? "Could not save that.");
      return;
    }
    setDone(true);
    setStatus("");
  }

  if (done) {
    return (
      <div className="thank-you">
        <h2>Recap saved</h2>
        <p>TWD HQ can read this in admin. Send it the day after the session.</p>
      </div>
    );
  }

  return (
    <form className="form-grid" onSubmit={onSubmit}>
      <div>
        <label htmlFor="recap-headcount">Headcount</label>
        <input
          id="recap-headcount"
          name="headcount"
          type="number"
          min="0"
          required
        />
      </div>
      <div>
        <label htmlFor="recap-went">How it went</label>
        <textarea id="recap-went" name="howItWent" required />
      </div>
      <div>
        <label htmlFor="recap-fix">Anything to fix</label>
        <textarea id="recap-fix" name="anythingToFix" />
      </div>
      <div>
        <button type="submit">Save recap</button>
      </div>
      {status ? <p>{status}</p> : null}
    </form>
  );
}
