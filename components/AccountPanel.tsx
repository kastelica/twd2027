"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type NightRow = {
  night_id: string;
  status: string;
  title: string;
  starts_at: string;
  slug: string;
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
          Member{plan ? ` · ${plan}` : ""}. {freeLeft} free {freeLeft === 1 ? "night" : "nights"} left this month.
        </p>
      ) : (
        <p>Not a member. Nights are $10 at the door.</p>
      )}
      {isAdmin ? (
        <p>
          <Link href="/admin">Admin</Link>
        </p>
      ) : null}

      <h2>My nights</h2>
      {upcoming.length === 0 ? <p>No upcoming nights.</p> : null}
      <ul className="account-list">
        {upcoming.map((row) => (
          <li key={`${row.night_id}-${row.status}`}>
            <Link href={`/nights/${row.slug || row.night_id}`}>{row.title}</Link>
            {" · "}
            {row.status}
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

      <h2>Past nights</h2>
      {past.length === 0 ? <p>No past nights.</p> : null}
      <ul className="account-list">
        {past.map((row) => (
          <li key={`${row.night_id}-${row.starts_at}`}>
            {row.title} · {row.status}
          </li>
        ))}
      </ul>

      {hosting.length > 0 ? (
        <>
          <h2>Nights you host</h2>
          <ul className="account-list">
            {hosting.map((night) => (
              <li key={night.slug}>
                {night.title} ·{" "}
                <Link href={`/host/n/${night.slug}?k=${encodeURIComponent(night.host_key)}`}>Roster</Link>
              </li>
            ))}
          </ul>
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
