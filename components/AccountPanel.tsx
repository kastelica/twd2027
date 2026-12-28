"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { HostChip, type HostChipData } from "@/components/HostChip";
import { HostRatingForm } from "@/components/HostRatingForm";

type NightRow = {
  night_id: string;
  status: string;
  title: string;
  starts_at: string;
  slug: string;
  host?: HostChipData | null;
};

export function AccountPanel({
  name,
  email,
  member,
  plan,
  freeLeft,
  upcoming,
  past,
  hosting,
  dashboard,
  isAdmin,
}: {
  name: string;
  email: string;
  member: boolean;
  plan: string;
  freeLeft: number;
  upcoming: NightRow[];
  past: NightRow[];
  hosting: { slug: string; title: string; starts_at: string; host_key: string }[];
  dashboard?: {
    monthCount: number;
    payEstimate: number;
    rating: string;
    tipTaps: number;
    comments: { rating: number; comment: string; created_at: string }[];
  } | null;
  isAdmin: boolean;
}) {
  const router = useRouter();
  const [status, setStatus] = useState("");

  async function saveName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = String(new FormData(event.currentTarget).get("name") ?? "").trim();
    const response = await fetch("/api/account", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "name", name: next }),
    });
    const body = (await response.json()) as { error?: string };
    setStatus(response.ok ? "Saved." : body.error ?? "Could not save that.");
    if (response.ok) router.refresh();
  }

  async function cancel(nightId: string) {
    const response = await fetch("/api/account", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "cancel", nightId }),
    });
    if (!response.ok) {
      setStatus("Could not cancel that.");
      return;
    }
    router.refresh();
  }

  async function logout() {
    await fetch("/api/login/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <div className="stack">
      <p>{email}</p>
      {member ? (
        <p>
          Member{plan ? ` · ${plan}` : ""}. {freeLeft} free {freeLeft === 1 ? "session" : "sessions"} left this month.
        </p>
      ) : (
        <p>Not a member. Sessions are $10 at the door.</p>
      )}
      {isAdmin ? (
        <p>
          <Link href="/admin">Admin</Link>
        </p>
      ) : null}

      <h2>My sessions</h2>
      {upcoming.length === 0 ? <p>No upcoming sessions.</p> : null}
      <ul className="account-list">
        {upcoming.map((row) => (
          <li key={`${row.night_id}-${row.status}`}>
            <Link href={`/sessions/${row.slug || row.night_id}`}>{row.title}</Link>
            {" · "}
            {row.status}
            {" · "}
            <HostChip host={row.host ?? null} />
            {row.status === "going" || row.status === "waitlist" ? (
              <>
                {" · "}
                <button type="button" className="text-button" onClick={() => void cancel(row.night_id)}>
                  Cancel
                </button>
              </>
            ) : null}
          </li>
        ))}
      </ul>

      <h2>Past sessions</h2>
      {past.length === 0 ? <p>No past sessions.</p> : null}
      <ul className="account-list">
        {past.map((row) => (
          <li key={`${row.night_id}-${row.starts_at}`}>
            {row.title} · {row.status}
            {" · "}
            <HostChip host={row.host ?? null} />
            {row.status === "attended" && row.host ? <HostRatingForm nightId={row.night_id} /> : null}
          </li>
        ))}
      </ul>

      {hosting.length > 0 || dashboard ? (
        <>
          <h2>Host dashboard</h2>
          {dashboard ? (
            <>
              <p>
                {dashboard.monthCount} sessions this month. Estimated pay ${dashboard.payEstimate}. This is an estimate:
                $50 a session plus 20% of ticket revenue.
              </p>
              <p>
                Rating {dashboard.rating}. Tip link taps: {dashboard.tipTaps}.
              </p>
            </>
          ) : null}
          <ul className="account-list">
            {hosting.map((night) => (
              <li key={night.slug}>
                {night.title} ·{" "}
                <Link href={`/host/n/${night.slug}?k=${encodeURIComponent(night.host_key)}`}>Roster</Link>
              </li>
            ))}
          </ul>
          {dashboard ? (
            <>
              <h2>Recent comments</h2>
              {dashboard.comments.length === 0 ? <p>No comments yet.</p> : null}
              <ul className="account-list">
                {dashboard.comments.map((row) => (
                  <li key={row.created_at}>
                    {row.rating} · {row.comment}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </>
      ) : null}

      <h2>Your name</h2>
      <form className="form-grid" onSubmit={saveName}>
        <div>
          <label htmlFor="account-name">Name</label>
          <input id="account-name" name="name" defaultValue={name} required />
        </div>
        <div>
          <button type="submit">Save name</button>
        </div>
        {status ? <p>{status}</p> : null}
      </form>
      <p>
        <button type="button" className="text-button" onClick={() => void logout()}>
          Log out
        </button>
      </p>
    </div>
  );
}
