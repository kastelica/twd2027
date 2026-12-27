"use client";

import { FormEvent, useState } from "react";

export function BusinessForm() {
  const [status, setStatus] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus("Saving…");
    const response = await fetch("/api/business", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
    });
    const body = (await response.json()) as { error?: string };
    if (!response.ok) {
      setStatus(body.error ?? "Could not save that.");
      return;
    }
    form.reset();
    setStatus("Saved. Thank you.");
  }

  return (
    <form className="form-grid" onSubmit={onSubmit}>
      <div>
        <label htmlFor="business-name">Name</label>
        <input id="business-name" name="name" required />
      </div>
      <div>
        <label htmlFor="business-email">Email</label>
        <input id="business-email" name="email" type="email" required />
      </div>
      <div>
        <label htmlFor="business-company">Company</label>
        <input id="business-company" name="company" required />
      </div>
      <div>
        <label htmlFor="business-city">City</label>
        <input id="business-city" name="city" defaultValue="San Diego" required />
      </div>
      <div>
        <label htmlFor="business-notes">What you need</label>
        <textarea id="business-notes" name="notes" required />
      </div>
      <div>
        <button type="submit">Send</button>
      </div>
      {status ? <p>{status}</p> : null}
    </form>
  );
}
