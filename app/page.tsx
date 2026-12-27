import Link from "next/link";
import { PublicShell } from "@/components/PublicShell";
import { SignupForm } from "@/components/SignupForm";
import { formatNightWhen } from "@/lib/format";
import { listUpcomingNights } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const nights = await listUpcomingNights("San Diego");

  return (
    <PublicShell>
      <section className="band">
        <div className="wrap stack">
          <h1>Thinking While Drinking</h1>
          <p className="lede">
            Guided conversation nights in San Diego. One topic, a short video or
            prompt, and about 90 minutes of open talk at a quiet brewery or bar.
          </p>
          <p>
            The current site counts more than 1,100 public nights and nearly
            13,000 members over about ten years. The talk is the point. The drink
            is optional.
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
              {nights.map((night) => (
                <li key={night.id}>
                  <Link href={`/nights/${night.id}`}>
                    <div className="night-title">{night.title}</div>
                    <div>{formatNightWhen(night.starts_at)}</div>
                    <div className="muted">
                      {night.venue_name ?? "Venue to be announced"}
                      {night.is_example ? " · example listing" : ""}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <p>
            <Link href="/nights">See the San Diego schedule</Link>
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
