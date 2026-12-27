import Link from "next/link";
import { PublicShell } from "@/components/PublicShell";
import { SignupForm } from "@/components/SignupForm";
import { formatNightWhen } from "@/lib/format";
import { listUpcomingNights } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const nights = await listUpcomingNights();

  return (
    <PublicShell>
      <section className="band">
        <div className="wrap stack">
          <h1>Thinking While Drinking</h1>
          <p className="lede">
            Guided conversation nights in San Diego and Phoenix. Thursday
            evenings and Sunday afternoons. One topic, a short video, and open
            talk at a quiet brewery or bar.
          </p>
          <p>
            About ten years, more than 1,100 public nights. The talk is the
            point. The drink is optional.
          </p>
        </div>
      </section>

      <section className="band band-alt">
        <div className="wrap stack">
          <h2>Why it matters</h2>
          <p>
            Most rooms fill up with small talk or phones. A TWD night gives
            people a reason to sit down with strangers and stay with one
            question long enough to hear each other.
          </p>
          <p>
            Nobody needs the right answer. People just need to show up curious
            and let the conversation go where it goes.
          </p>
        </div>
      </section>

      <section className="band">
        <div className="wrap stack">
          <h2>Upcoming nights</h2>
          {nights.length === 0 ? (
            <p>No nights are on the calendar yet.</p>
          ) : (
            <ul className="night-list">
              {nights.slice(0, 6).map((night) => (
                <li key={night.id}>
                  <Link href={`/nights/${night.id}`}>
                    <div className="night-title">{night.title}</div>
                    <div>{formatNightWhen(night.starts_at, night.city)}</div>
                    <div className="muted">
                      {night.city}
                      {night.venue_name ? ` · ${night.venue_name}` : ""}
                      {night.venue_tbc ? " · venue TBC" : ""}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <p>
            <Link href="/nights">See nights by city</Link>
          </p>
        </div>
      </section>

      <section className="band band-alt">
        <div className="wrap stack">
          <h2>Email</h2>
          <p>Leave an email if you want to hear about upcoming nights.</p>
          <SignupForm kind="email_signup" />
        </div>
      </section>
    </PublicShell>
  );
}
