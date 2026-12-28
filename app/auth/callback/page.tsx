"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PublicShell } from "@/components/PublicShell";

export default function AuthCallbackPage() {
  const router = useRouter();
  const [status, setStatus] = useState("Signing you in…");

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const query = new URLSearchParams(window.location.search);
    const access = hash.get("access_token") || query.get("access_token") || "";
    const refresh = hash.get("refresh_token") || query.get("refresh_token") || "";
    const code = query.get("code") || "";

    async function finish() {
      const response = await fetch("/api/login/session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ access_token: access, refresh_token: refresh, code }),
      });
      if (!response.ok) {
        setStatus("That sign-in link did not work. Ask for a new one.");
        return;
      }
      router.replace("/account");
      router.refresh();
    }

    if (!access && !refresh && !code) {
      setStatus("That sign-in link did not work. Ask for a new one.");
      return;
    }
    void finish();
  }, [router]);

  return (
    <PublicShell>
      <section className="band">
        <div className="wrap wrap-narrow stack">
          <h1>Log in</h1>
          <p>{status}</p>
        </div>
      </section>
    </PublicShell>
  );
}
