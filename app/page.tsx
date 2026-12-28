import Link from "next/link";
import { HostChip } from "@/components/HostChip";
import { NightRow } from "@/components/NightRow";
import { SessionHow } from "@/components/SessionHow";
import { PublicShell } from "@/components/PublicShell";
import { SignupForm } from "@/components/SignupForm";
import { TopicStill } from "@/components/TopicStill";
import { formatNextNightLabel, formatVenuePlace } from "@/lib/format";
import { withNightQuestions } from "@/lib/night-list";
import { isPublicCity } from "@/lib/cities";
import { getHostByPersonId, listPublicHosts } from "@/lib/host-public";
import { listUpcomingNights } from "@/lib/queries";
import { nightPath } from "@/lib/slugs";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const nights = (await listUpcomingNights()).filter((night) => isPublicCity(night.city));
  const featured = nights[0];
  const listed = await withNightQuestions(nights.slice(1, 7));
  const featuredQuestions = featured ? (await withNightQuestions([featured]))[0]?.questions ?? [] : [];
  const featuredHost = featured ? await getHostByPersonId(featured.host_person_id) : null;
  const listedHosts = await Promise.all(listed.map(({ night }) => getHostByPersonId(night.host_person_id)));
  const sanDiegoHost = (await listPublicHosts())[0] ?? null;
  const venue = featured
    ? `${formatVenuePlace(featured.venue_name, featured.city)}${
        featured.venue_tbc ? " · to be confirmed" : ""
      }`
    : "";

  return (
    <PublicShell>
      <section className="band">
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
                  <HostChip
                    host={
                      featuredHost
                        ? {
                            slug: featuredHost.slug,
                            display_name: featuredHost.display_name,
                            photo_url: featuredHost.photo_url,
                            bio: featuredHost.bio,
                            why_host: featuredHost.why_host,
                            neighborhood: featuredHost.neighborhood,
                            rating_avg: featuredHost.rating_avg,
                            rating_count: featuredHost.rating_count,
                          }
                        : null
                    }
                  />
                </p>
                <p>
                  <Link className="button" href={`${nightPath(featured)}#rsvp`}>
                    RSVP
                  </Link>
                </p>
                <SessionHow
                  inset
                  concept={featured.concept}
                  questions={featuredQuestions}
                  youtubeUrl={featured.youtube_url}
                  duration={featured.duration}
                  startsAt={featured.starts_at}
                  city={featured.city}
                  sessionHref={nightPath(featured)}
                  rsvpHref={featured.ticket_url || `${nightPath(featured)}#rsvp`}
                  ticketUrl={featured.ticket_url}
                />
              </div>
            ) : (
              <h1>Thinking While Drinking</h1>
            )}
            <p className="home-about">
              Guided conversation sessions in San Diego.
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
          <h2>Upcoming sessions</h2>
          {listed.length === 0 ? (
            <p>No other sessions are on the calendar yet.</p>
          ) : (
            <ul className="night-list">
              {listed.map(({ night, questions }, index) => {
                const host = listedHosts[index];
                return (
                  <NightRow
                    key={night.id}
                    night={night}
                    questions={questions}
                    showStill
                    host={
                      host
                        ? {
                            slug: host.slug,
                            display_name: host.display_name,
                            photo_url: host.photo_url,
                            bio: host.bio,
                            why_host: host.why_host,
                            neighborhood: host.neighborhood,
                            rating_avg: host.rating_avg,
                            rating_count: host.rating_count,
                          }
                        : null
                    }
                  />
                );
              })}
            </ul>
          )}
          <p>
            <Link href="/sessions">See all sessions</Link>
          </p>
        </div>
      </section>

      {sanDiegoHost ? (
        <section className="band band-alt">
          <div className="wrap stack measure">
            <h2>Meet your San Diego host</h2>
            <p>
              <HostChip
                host={{
                  slug: sanDiegoHost.slug,
                  display_name: sanDiegoHost.display_name,
                  photo_url: sanDiegoHost.photo_url,
                  bio: sanDiegoHost.bio,
                  why_host: sanDiegoHost.why_host,
                  neighborhood: sanDiegoHost.neighborhood,
                  rating_avg: sanDiegoHost.rating_avg,
                  rating_count: sanDiegoHost.rating_count,
                }}
              />
            </p>
            {sanDiegoHost.bio ? <p>{sanDiegoHost.bio}</p> : null}
          </div>
        </section>
      ) : null}

      <section className="band band-alt">
        <div className="wrap stack">
          <h2>How a session works</h2>
          <div className="how-row">
            <p>Watch the short video for that session.</p>
            <p>Sit down at one table.</p>
            <p>Talk through the questions. A host keeps it fair.</p>
          </div>
          <p>
            <Link href="/how">More on how a session works</Link>
          </p>
        </div>
      </section>

      <section className="band band-alt">
        <div className="wrap split">
          <h2>The sessions so far</h2>
          <div className="stack measure">
            <p>
              About ten years and more than 1,100 sessions in San Diego. One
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
            <p>$10 a month or $100 a year. Two free sessions a month. Extra sessions are $10.</p>
            <p>
              <Link href="/membership">Membership</Link>
            </p>
          </div>
        </div>
      </section>


      <section className="band">
        <div className="wrap split">
          <h2>Email</h2>
          <div className="stack">
            <p>Leave an email if you want to hear about upcoming sessions.</p>
            <SignupForm kind="email_signup" />
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
