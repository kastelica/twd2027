"use client";

import { FormEvent, useState } from "react";

export function RsvpForm({ nightId }: { nightId: string }) {
  const [status, setStatus] = useState("");
  const [done, setDone] = useState("");
  const [ticketUrl, setTicketUrl] = useState("");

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
    const body = (await response.json()) as {
      error?: string;
      message?: string;
      ticketUrl?: string;
    };
    if (!response.ok) {
      setStatus(body.error ?? "Could not save that.");
      return;
    }
    form.reset();
    setDone(body.message ?? "You are on the list.");
    setTicketUrl(body.ticketUrl ?? "");
    setStatus("");
  }

  if (done) {
    return (
      <div className="thank-you">
        <h2>You are on the list</h2>
        <p>{done}</p>
        {ticketUrl ? (
          <p>
            <a href={ticketUrl}>Tickets and RSVP</a>
          </p>
        ) : null}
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
