"use client";

import { FormEvent, useState } from "react";

export function HostCandidateForm() {
  const [status, setStatus] = useState("");
  const [done, setDone] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    setStatus("Saving…");
    const response = await fetch("/api/host-candidates", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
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
    return <p>Thank you. We will read this and write back if it looks like a fit.</p>;
  }

  return (
    <form className="form-grid" onSubmit={onSubmit}>
      <div>
        <label htmlFor="cand-name">Name</label>
        <input id="cand-name" name="name" required />
      </div>
      <div>
        <label htmlFor="cand-email">Email</label>
        <input id="cand-email" name="email" type="email" required />
      </div>
      <div>
        <label htmlFor="cand-phone">Phone</label>
        <input id="cand-phone" name="phone" required />
      </div>
      <div>
        <label htmlFor="cand-neighborhood">San Diego neighborhood</label>
        <input id="cand-neighborhood" name="neighborhood" required />
      </div>
      <label>
        <input type="checkbox" name="thu" value="yes" /> Thursday evenings
      </label>
      <label>
        <input type="checkbox" name="sun" value="yes" /> Sunday afternoons
      </label>
      <div>
        <label htmlFor="cand-why">Why you would enjoy hosting</label>
        <textarea id="cand-why" name="why" required />
      </div>
      <div>
        <label htmlFor="cand-group">Link to you leading a group, optional</label>
        <input id="cand-group" name="groupLink" />
      </div>
      <div>
        <label htmlFor="cand-video">60-second intro video link, optional</label>
        <input id="cand-video" name="videoLink" />
      </div>
      <div>
        <label htmlFor="cand-heard">How you heard about this</label>
        <input id="cand-heard" name="heard" />
      </div>
      <div>
        <button type="submit">Send</button>
      </div>
      {status ? <p>{status}</p> : null}
    </form>
  );
}
