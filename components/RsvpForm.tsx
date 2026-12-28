"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { HostChip, type HostChipData } from "@/components/HostChip";

type Confirmation = {
  status: string;
  message: string;
  ticketUrl: string;
  cancelUrl: string;
  icsUrl: string;
  mapUrl: string;
  date: string;
  time: string;
  venue: string;
  title: string;
  videoUrl: string;
  hostName: string;
};

export function RsvpForm({
  nightId,
  full,
  name = "",
  email = "",
  signedIn = false,
  host = null,
}: {
  nightId: string;
  full?: boolean;
  host?: HostChipData | null;
  name?: string;
  email?: string;
  signedIn?: boolean;
}) {
  const [status, setStatus] = useState("");
  const [done, setDone] = useState<Confirmation | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("Saving…");
    const response = await fetch("/api/forms", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        kind: "rsvp",
        nightId,
        name: String(data.get("name") ?? ""),
        email: String(data.get("email") ?? ""),
        payAtDoor: data.get("payAtDoor") === "on",
        showUp: data.get("showUp") === "on",
        emailUpdates: data.get("emailUpdates") === "on",
      }),
    });
    const body = (await response.json()) as Confirmation & { error?: string };
    if (!response.ok) {
      setStatus(body.error ?? "Could not save that.");
      return;
    }
    setDone(body);
    setStatus("");
  }

  if (done) {
    return (
      <div className="thank-you rsvp-confirm">
        <h2>{done.status === "waitlist" ? "You are on the waitlist" : "You are on the list"}</h2>
        {done.message ? <p>{done.message}</p> : null}
        <p>{done.title}</p>
        <p>
          <HostChip host={host} />
        </p>
        <p className="rsvp-confirm-when">
          <span>{done.date}</span>
          <span>{done.time}</span>
          <span>
            {done.venue} <a href={done.mapUrl}>Map</a>
          </span>
        </p>
        {done.videoUrl ? (
          <p>
            <a href={done.videoUrl}>Watch the video</a>
          </p>
        ) : null}
        {done.ticketUrl && done.status !== "waitlist" ? (
          <p>
            <a href={done.ticketUrl}>Tickets</a>
          </p>
        ) : null}
        {done.status !== "waitlist" ? (
          <p>
            <a href={done.icsUrl}>Add to calendar</a>
          </p>
        ) : null}
        <p>
          <a href={done.cancelUrl}>Cancel this RSVP</a>
        </p>
        {signedIn ? (
          <p>
            <Link href="/account">My sessions</Link>
          </p>
        ) : (
          <p>
            <Link href="/login">Log in to manage your sessions</Link>
          </p>
        )}
      </div>
    );
  }

  return (
    <form className="form-grid rsvp-form" onSubmit={onSubmit}>
      {full ? <p>This session is full. RSVP puts you on the waitlist.</p> : null}
      <div>
        <label htmlFor="rsvp-name">Name</label>
        <input id="rsvp-name" name="name" required defaultValue={name} />
      </div>
      <div>
        <label htmlFor="rsvp-email">Email</label>
        <input id="rsvp-email" name="email" type="email" required defaultValue={email} readOnly={signedIn} />
      </div>
      <div className="rsvp-checks">
        <label htmlFor="rsvp-pay">
          <input id="rsvp-pay" name="payAtDoor" type="checkbox" required />
          <span>I&apos;ll pay $10 at the door, unless I&apos;m using a free member session.</span>
        </label>
        <label htmlFor="rsvp-show">
          <input id="rsvp-show" name="showUp" type="checkbox" required />
          <span>I&apos;ll do my best to show up, and I&apos;ll let you know if my plans change.</span>
        </label>
        <p className="rsvp-check-note">
          If plans change, cancel from the confirmation email.
        </p>
        <label htmlFor="rsvp-updates">
          <input id="rsvp-updates" name="emailUpdates" type="checkbox" />
          <span>Email me a reminder and updates about this session.</span>
        </label>
      </div>
      <div>
        <button type="submit">{full ? "Join the waitlist" : "RSVP"}</button>
      </div>
      {status ? <p>{status}</p> : null}
    </form>
  );
}
