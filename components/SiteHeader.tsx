"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { useRouter } from "next/navigation";

const LINKS = [
  { href: "/nights", label: "Nights" },
  { href: "/how", label: "How a night works" },
  { href: "/host", label: "Host" },
  { href: "/membership", label: "Membership" },
  { href: "/about", label: "About" },
];

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {open ? (
        <path
          d="M6 6l12 12M18 6L6 18"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M4 7h16M4 12h16M4 17h16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [account, setAccount] = useState<{ signedIn: boolean; firstName?: string } | null>(null);
  const menuId = useId();
  const router = useRouter();

  useEffect(() => {
    void fetch("/api/account")
      .then((response) => response.json())
      .then((body: { signedIn?: boolean; firstName?: string }) => {
        setAccount({ signedIn: Boolean(body.signedIn), firstName: body.firstName });
      })
      .catch(() => setAccount({ signedIn: false }));
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function logout() {
    await fetch("/api/login/logout", { method: "POST" });
    setAccount({ signedIn: false });
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link className="brand" href="/" onClick={() => setOpen(false)}>
          Thinking While Drinking
        </Link>
        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          <MenuIcon open={open} />
        </button>
        <nav id={menuId} className={`nav${open ? " is-open" : ""}`}>
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>
              {link.label}
            </Link>
          ))}
          {account?.signedIn ? (
            <>
              <Link href="/account" onClick={() => setOpen(false)}>
                {account.firstName || "My account"}
              </Link>
              <button type="button" className="nav-text" onClick={() => void logout()}>
                Log out
              </button>
            </>
          ) : (
            <Link href="/login" onClick={() => setOpen(false)}>
              Log in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
