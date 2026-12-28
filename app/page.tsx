import Link from "next/link";
import { NightRow } from "@/components/NightRow";
import { PublicShell } from "@/components/PublicShell";
import { SignupForm } from "@/components/SignupForm";
import { TopicStill } from "@/components/TopicStill";
import { formatNextNightLabel, formatVenuePlace } from "@/lib/format";
import { withNightQuestions } from "@/lib/night-list";
import { isPublicCity } from "@/lib/cities";
import { listUpcomingNights } from "@/lib/queries";
import { nightPath } from "@/lib/slugs";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const nights = (await listUpcomingNights()).filter((night) => isPublicCity(night.city));
  const featured = nights[0];
  const listed = await withNightQuestions(nights.slice(1, 7));
  const venue = featured
    ? `${formatVenuePlace(featured.venue_name, featured.city)}${
        featured.venue_tbc ? " · to be confirmed" : ""
      }`
    : "";

  return (
    <PublicShell>
      <section className="band band-ink">
        <div className="wrap home-hero">
          <div className="stack">
            {featured ? (
              <div className="featured-night">
                <p className="featured-when">
                  {formatNextNightLabel(featured.starts_at, featured.city)}
                </p>
                <h1>
                  <Link href={nightPath(featured)}>{featured.title}</Link>
                </h1>
                <p className="featured-venue">{venue}</p>
                <p>
                  <Link href={`${nightPath(featured)}#rsvp`}>RSVP</Link>
                </p>
              </div>
            ) : (
              <h1>Thinking While Drinking</h1>
            )}
            <p className="home-about">
              Guided conversation nights in San Diego.
            </p>
          </div>
          <div className="home-art">
            {featured ? (
              <Link className="home-art-link" href={nightPath(featured)}>
                <TopicStill
                  url={featured.youtube_url}
                  placeholder={!featured.youtube_url}
                  title={featured.title}
                  hero
                />
              </Link>
            ) : (
              <TopicStill url={null} placeholder title="A table, a question" hero />
            )}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap stack">
          <h2>Upcoming nights</h2>
          {listed.length === 0 ? (
            <p>No other nights are on the calendar yet.</p>
          ) : (
            <ul className="night-list">
              {listed.map(({ night, questions }) => (
                <NightRow key={night.id} night={night} questions={questions} showStill />
              ))}
            </ul>
          )}
          <p>
            <Link href="/nights">See all nights</Link>
          </p>
        </div>
      </section>

      <section className="band band-alt">
        <div className="wrap stack">
          <h2>How a night works</h2>
          <div className="how-row">
            <p>Watch the short video for that night.</p>
            <p>Sit down at one table.</p>
            <p>Talk through the questions. A host keeps it fair.</p>
          </div>
          <p>
            <Link href="/how">More on how a night works</Link>
          </p>
        </div>
      </section>

      <section className="band band-ink">
        <div className="wrap split">
          <h2>The nights so far</h2>
          <div className="stack measure">
            <p>
              About ten years and more than 1,100 nights in San Diego. One
              topic, a short video, and real conversation.
            </p>
            <p>
              <Link href="/about">About TWD</Link>
            </p>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <h2>Membership</h2>
          <div className="stack measure">
            <p>$10 a month or $100 a year. Two free nights a month. Extra nights are $10.</p>
            <p>
              <Link href="/membership">Membership</Link>
            </p>
          </div>
        </div>
      </section>

      <section className="band band-alt">
        <div className="wrap split">
          <h2>Become a host</h2>
          <div className="stack measure">
            <p>
              One host in San Diego runs Thursday evening and Sunday afternoon.
              TWD picks the topic and supplies the video and questions.
            </p>
            <p>
              <Link href="/host">Host a night</Link>
            </p>
          </div>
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
