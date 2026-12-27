"use client";

import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link className="brand" href="/">
          Thinking While Drinking
        </Link>
        <nav className="nav">
          <Link href="/nights">Nights</Link>
          <Link href="/how">How a night works</Link>
          <Link href="/host">Host</Link>
          <Link href="/membership">Membership</Link>
          <Link href="/about">About</Link>
        </nav>
      </div>
    </header>
  );
}
