"use client";

import { FormEvent, useState } from "react";

export function RsvpForm({ nightId }: { nightId: string }) {
  const [status, setStatus] = useState("");
  const [done, setDone] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus("Saving…");
    const response = await fetch("/api/forms", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind: "rsvp", nightId, ...data }),
    });
    const body = (await response.json()) as { error?: string };
    if (!response.ok) {
      setStatus(body.error ?? "Could not save that.");
      return;
    }
    form.reset();
    setDone(true);
    setStatus("");
  }

  if (done) {
    return (
      <div className="thank-you">
        <h2>You are on the list</h2>
        <p>The host will have your name for a rough count. Come as you are.</p>
      </div>
    );
  }

  return (
    <form className="form-grid" onSubmit={onSubmit}>
      <div>
        <label htmlFor="rsvp-name">Name</label>
        <input id="rsvp-name" name="name" required />
      </div>
      <div>
        <label htmlFor="rsvp-email">Email</label>
        <input id="rsvp-email" name="email" type="email" required />
      </div>
      <div>
        <button type="submit">RSVP</button>
      </div>
      {status ? <p>{status}</p> : null}
    </form>
  );
}
