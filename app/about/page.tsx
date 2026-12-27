import Link from "next/link";
import { PublicShell } from "@/components/PublicShell";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata = {
  title: "About",
  description: "Thinking While Drinking has run guided conversation nights in San Diego for about ten years.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <PublicShell>
      <section className="band band-ink">
        <div className="wrap stack">
          <h1>About</h1>
          <p className="lede measure">
            Guided conversation nights in San Diego for about ten years, and now
            Phoenix.
          </p>
        </div>
      </section>
      <section className="band">
        <div className="wrap split">
          <h2>The nights</h2>
          <div className="stack measure">
            <p>
              More than 1,100 public nights. One topic, a short video, and a
              table of people talking it through.
            </p>
            <p>San Diego is first. Phoenix public nights start in March.</p>
            <p>
              <Link href="/how">How a night works</Link>
            </p>
          </div>
        </div>
      </section>
      <section className="band band-alt">
        <div className="wrap split">
          <h2>HQ</h2>
          <div className="stack measure">
            <p>Aaron K, founder.</p>
            <p>Bob K, co-host and HQ.</p>
            <p>
              Write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
            </p>
          </div>
        </div>
      </section>
      <section className="band">
        <div className="wrap split">
          <h2>What comes next</h2>
          <div className="stack measure">
            <p>
              Paid city hosts. Each host runs Thursday evening and Sunday
              afternoon.
            </p>
            <p>
              <Link href="/host">Host a night</Link>
              {" · "}
              <Link href="/membership">Membership</Link>
            </p>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
