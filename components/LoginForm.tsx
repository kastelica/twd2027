"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [wait, setWait] = useState(0);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const access = hash.get("access_token");
    const refresh = hash.get("refresh_token");
    if (!access || !refresh) return;
    void fetch("/api/login/session", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ access_token: access, refresh_token: refresh }),
    }).then(async (response) => {
      if (!response.ok) {
        setStatus("That sign-in link did not work. Ask for a code.");
        return;
      }
      router.push("/account");
      router.refresh();
    });
  }, [router]);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = window.setTimeout(() => setWait((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [wait]);

  async function sendCode(event?: FormEvent) {
    event?.preventDefault();
    setStatus("Sending…");
    const response = await fetch("/api/login/start", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const body = (await response.json()) as { error?: string };
    if (!response.ok) {
      setStatus(body.error ?? "Could not send a code.");
      return;
    }
    setSent(true);
    setWait(60);
    setStatus("Check your email for a sign-in link or a 6-digit code.");
  }

  async function verify(event: FormEvent) {
    event.preventDefault();
    setStatus("Checking…");
    const response = await fetch("/api/login/verify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, code }),
    });
    const body = (await response.json()) as { error?: string };
    if (!response.ok) {
      setStatus(body.error ?? "That code is wrong or expired. Ask for a new one.");
      return;
    }
    router.push("/account");
    router.refresh();
  }

  if (!sent) {
    return (
      <form className="form-grid" onSubmit={sendCode}>
        <div>
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <div>
          <button type="submit">Email me a code</button>
        </div>
        {status ? <p>{status}</p> : null}
      </form>
    );
  }

  return (
    <form className="form-grid" onSubmit={verify}>
      <p>We sent a sign-in link and a 6-digit code to {email}.</p>
      <div>
        <label htmlFor="login-code">Code</label>
        <input
          id="login-code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          required
          value={code}
          onChange={(event) => setCode(event.target.value)}
        />
      </div>
      <div>
        <button type="submit">Log in</button>
      </div>
      <p>
        {wait > 0 ? (
          `You can ask for another code in ${wait}s.`
        ) : (
          <button type="button" className="text-button" onClick={() => void sendCode()}>
            Send another code
          </button>
        )}
      </p>
      {status ? <p>{status}</p> : null}
    </form>
  );
}
