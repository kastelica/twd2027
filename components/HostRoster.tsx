"use client";

import { FormEvent, useState } from "react";

type Guest = {
  person_id: string;
  name: string;
  email: string;
  status: string;
};

export function HostRoster({
  nightId,
  hostKey,
  guests,
}: {
  nightId: string;
  hostKey: string;
  guests: Guest[];
}) {
  const [rows, setRows] = useState(guests);
  const [note, setNote] = useState("");

  async function post(body: Record<string, string>) {
    const response = await fetch("/api/host/rsvp", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ nightId, hostKey, ...body }),
    });
    const data = (await response.json()) as { error?: string; guests?: Guest[] };
    if (!response.ok) {
      setNote(data.error ?? "Could not save that.");
      return;
    }
    if (data.guests) setRows(data.guests);
    setNote("");
  }

  async function addWalkIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    await post({ action: "walkin", name: String(data.name ?? ""), email: String(data.email ?? "") });
    form.reset();
  }

  const going = rows.filter((row) => row.status === "going" || row.status === "attended").length;
  const waitlist = rows.filter((row) => row.status === "waitlist").length;

  return (
    <div className="stack">
      <p>
        {going} going · {waitlist} waitlist
      </p>
      <ul className="host-roster">
        {rows.map((guest) => (
          <li key={guest.person_id}>
            <span>
              {guest.name || guest.email} · {guest.status}
            </span>
            <span className="host-roster-actions">
              <button type="button" onClick={() => post({ action: "status", personId: guest.person_id, status: "attended" })}>
                Here
              </button>
              <button type="button" onClick={() => post({ action: "status", personId: guest.person_id, status: "no_show" })}>
                No show
              </button>
            </span>
          </li>
        ))}
      </ul>
      <form className="form-grid" onSubmit={addWalkIn}>
        <h2>Walk-in</h2>
        <div>
          <label htmlFor="walkin-name">Name</label>
          <input id="walkin-name" name="name" required />
        </div>
        <div>
          <label htmlFor="walkin-email">Email</label>
          <input id="walkin-email" name="email" type="email" required />
        </div>
        <button type="submit">Add walk-in</button>
      </form>
      {note ? <p>{note}</p> : null}
    </div>
  );
}
