import Link from "next/link";
import { DateBlock } from "@/components/DateBlock";
import { PublicShell } from "@/components/PublicShell";
import { SignupForm } from "@/components/SignupForm";
import { TopicStill } from "@/components/TopicStill";
import { listUpcomingNights } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const nights = await listUpcomingNights();
  const featured = nights[0];

  return (
    <PublicShell>
      <section className="band band-ink">
        <div className="wrap home-hero">
          <div className="stack">
            <h1>Thinking While Drinking</h1>
            <p className="lede">
              Guided conversation nights in San Diego and Phoenix. Thursday
              evenings and Sunday afternoons. One topic, a short video, and open
              talk at a quiet brewery or bar.
            </p>
            <p className="measure">
              About ten years, more than 1,100 public nights. The talk is the
              point. The drink is optional.
            </p>
          </div>
          <div className="home-art">
            {featured ? (
              <TopicStill
                url={featured.youtube_url}
                placeholder={!featured.youtube_url}
                title={featured.title}
                hero
              />
            ) : (
              <TopicStill url={null} placeholder title="A table, a question" hero />
            )}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <h2>Why it matters</h2>
          <div className="stack measure">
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
        </div>
      </section>

      <section className="band band-alt">
        <div className="wrap stack">
          <h2>Upcoming nights</h2>
          {nights.length === 0 ? (
            <p>No nights are on the calendar yet.</p>
          ) : (
            <ul className="night-list">
              {nights.slice(0, 6).map((night) => (
                <li className="night-row" key={night.id}>
                  <DateBlock iso={night.starts_at} city={night.city} />
                  <div>
                    <Link href={`/nights/${night.id}`}>
                      <div className="night-title">{night.title}</div>
                    </Link>
                    <p className="muted">
                      {night.city}
                      {night.venue_name ? ` · ${night.venue_name}` : ""}
                      {night.venue_tbc ? " · venue TBC" : ""}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <p>
            <Link href="/nights">See nights by city</Link>
          </p>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <h2>Email</h2>
          <div className="stack">
            <p>Leave an email if you want to hear about upcoming nights.</p>
            <SignupForm kind="email_signup" />
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
