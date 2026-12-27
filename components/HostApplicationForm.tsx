"use client";

import { FormEvent, useState } from "react";

export function HostApplicationForm({ topicFrom = "" }: { topicFrom?: string }) {
  const [status, setStatus] = useState("");
  const [done, setDone] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("Saving…");
    const response = await fetch("/api/host-applications", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: String(data.get("name") ?? ""),
        email: String(data.get("email") ?? ""),
        phone: String(data.get("phone") ?? ""),
        city: String(data.get("city") ?? ""),
        thursdayEvenings: data.get("thursdayEvenings") === "on",
        sundayAfternoons: data.get("sundayAfternoons") === "on",
        whyHost: String(data.get("whyHost") ?? ""),
        experience: String(data.get("experience") ?? ""),
        link: String(data.get("link") ?? ""),
        topicFrom: String(data.get("topicFrom") ?? ""),
        heardAbout: String(data.get("heardAbout") ?? ""),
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
        <h2>Thank you</h2>
        <p>
          Your application is in. Aaron K will read it and write back if it looks
          like a fit. Nothing else is needed from you right now.
        </p>
      </div>
    );
  }

  return (
    <form className="form-grid host-apply" onSubmit={onSubmit}>
      <div>
        <label htmlFor="host-name">Name (required)</label>
        <input id="host-name" name="name" required />
      </div>
      <div>
        <label htmlFor="host-email">Email (required)</label>
        <input id="host-email" name="email" type="email" required />
      </div>
      <div>
        <label htmlFor="host-phone">Phone (optional)</label>
        <input id="host-phone" name="phone" type="tel" />
      </div>
      <div>
        <label htmlFor="host-city">City (required)</label>
        <select id="host-city" name="city" defaultValue="San Diego" required>
          <option value="San Diego">San Diego</option>
          <option value="Phoenix">Phoenix</option>
          <option value="Other">Other</option>
        </select>
      </div>
      <fieldset className="host-availability">
        <legend>When you can host (required)</legend>
        <label>
          <input type="checkbox" name="thursdayEvenings" /> Thursday evenings
        </label>
        <label>
          <input type="checkbox" name="sundayAfternoons" /> Sunday afternoons
        </label>
      </fieldset>
      <div>
        <label htmlFor="host-why">Why you would enjoy hosting (required)</label>
        <textarea id="host-why" name="whyHost" required />
      </div>
      <div>
        <label htmlFor="host-experience">
          Experience leading groups or conversations
        </label>
        <textarea id="host-experience" name="experience" />
      </div>
      <div>
        <label htmlFor="host-link">Link (optional)</label>
        <input id="host-link" name="link" type="url" placeholder="https://" />
      </div>
      <div>
        <label htmlFor="host-topic">Topic you came from</label>
        <input id="host-topic" name="topicFrom" defaultValue={topicFrom} />
      </div>
      <div>
        <label htmlFor="host-heard">How you heard about TWD (required)</label>
        <input id="host-heard" name="heardAbout" required />
      </div>
      <div>
        <button type="submit">Send application</button>
      </div>
      {status ? <p>{status}</p> : null}
    </form>
  );
}
