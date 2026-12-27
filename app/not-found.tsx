import Link from "next/link";
import { PublicShell } from "@/components/PublicShell";

export default function NotFound() {
  return (
    <PublicShell>
      <section className="band band-ink">
        <div className="wrap stack">
          <h1>Page not found</h1>
          <p className="lede">That address is not on this site.</p>
        </div>
      </section>
      <section className="band">
        <div className="wrap stack">
          <p>
            <Link href="/">Home</Link>
            {" · "}
            <Link href="/nights">Nights</Link>
            {" · "}
            <Link href="/contact">Contact</Link>
          </p>
        </div>
      </section>
    </PublicShell>
  );
}
