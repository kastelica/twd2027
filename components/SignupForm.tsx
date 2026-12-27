"use client";

import { FormEvent, useState } from "react";

export function SignupForm({
  kind,
  cityDefault = "San Diego",
  extra,
}: {
  kind: "email_signup" | "membership_interest" | "host_interest";
  cityDefault?: string;
  extra?: boolean;
}) {
  const [status, setStatus] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus("Saving…");
    const response = await fetch("/api/forms", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind, ...data }),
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
      {kind !== "email_signup" ? (
        <div>
          <label htmlFor={`${kind}-name`}>Name</label>
          <input id={`${kind}-name`} name="name" required />
        </div>
      ) : null}
      <div>
        <label htmlFor={`${kind}-email`}>Email</label>
        <input id={`${kind}-email`} name="email" type="email" required />
      </div>
      {kind !== "email_signup" ? (
        <div>
          <label htmlFor={`${kind}-city`}>City</label>
          <input id={`${kind}-city`} name="city" defaultValue={cityDefault} required />
        </div>
      ) : null}
      {extra ? (
        <div>
          <label htmlFor={`${kind}-words`}>A few words</label>
          <textarea id={`${kind}-words`} name="words" required />
        </div>
      ) : null}
      <div>
        <button type="submit">
          {kind === "host_interest"
            ? "Send host interest"
            : kind === "membership_interest"
              ? "Join the interest list"
              : "Sign up for email"}
        </button>
      </div>
      {status ? <p>{status}</p> : null}
    </form>
  );
}
