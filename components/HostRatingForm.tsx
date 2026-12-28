"use client";

import { FormEvent, useState } from "react";

export function HostRatingForm({ nightId }: { nightId: string }) {
  const [status, setStatus] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    const response = await fetch("/api/host-ratings", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ nightId, rating: Number(data.rating), comment: data.comment }),
    });
    const body = (await response.json()) as { error?: string };
    setStatus(response.ok ? "Saved." : body.error ?? "Could not save that.");
  }

  return (
    <form className="form-grid" onSubmit={onSubmit}>
      <label>
        Rate the host
        <select name="rating" defaultValue="5">
          {[1, 2, 3, 4, 5].map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </label>
      <label>
        Private note, optional
        <textarea name="comment" />
      </label>
      <button type="submit">Save rating</button>
      {status ? <p>{status}</p> : null}
    </form>
  );
}
