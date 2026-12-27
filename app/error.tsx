"use client";

import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="band band-ink">
          <div className="wrap stack">
            <h1>Something went wrong</h1>
            <p className="lede">The page could not load. Try again, or go back to nights.</p>
          </div>
        </section>
        <section className="band">
          <div className="wrap stack">
            <p>
              <button type="button" onClick={() => reset()}>
                Try again
              </button>
            </p>
            <p>
              <Link href="/nights">Nights</Link>
              {" · "}
              <Link href="/contact">Contact</Link>
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
