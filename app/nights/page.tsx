import Link from "next/link";
import { DateBlock } from "@/components/DateBlock";
import { PublicShell } from "@/components/PublicShell";
import { TopicStill } from "@/components/TopicStill";
import { listCities, listUpcomingNights } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function NightsPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string }>;
}) {
  const { city: cityParam } = await searchParams;
  const cities = await listCities();
  const city = cityParam || cities[0] || "San Diego";
  const nights = await listUpcomingNights(city);

  return (
    <PublicShell>
      <section className="band">
        <div className="wrap stack">
          <h1>Nights</h1>
          <p className="measure">
            San Diego and Phoenix. Thursday nights run 7 to 9 PM. Sunday
            afternoons run 2 to 4 PM. Each night has its own topic. When both
            cities meet on the same date, they use that night&apos;s topic.
            Phoenix public nights start in March.
          </p>
          <div className="city-switch">
            {cities.map((name) => (
              <Link
                key={name}
                className={`city-badge${name === city ? " is-current" : ""}`}
                href={`/nights?city=${encodeURIComponent(name)}`}
              >
                {name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="band band-alt">
        <div className="wrap">
          {nights.length === 0 ? (
            <p>No upcoming nights in {city} yet.</p>
          ) : (
            <ul className="night-list">
              {nights.map((night) => (
                <li className="night-row" key={night.id}>
                  <DateBlock iso={night.starts_at} city={night.city} />
                  <div className="night-row-body">
                    <div className="stack">
                      <Link href={`/nights/${night.id}`}>
                        <div className="night-title">{night.title}</div>
                      </Link>
                      {night.topic_proposed ? <p className="muted">Proposed topic</p> : null}
                      <div className="venue-card">
                        <strong>{night.venue_name ?? "Venue to be announced"}</strong>
                        <p className="muted">
                          {night.city}
                          {night.venue_tbc ? " · venue TBC" : ""}
                        </p>
                      </div>
                    </div>
                    <TopicStill
                      url={night.youtube_url}
                      placeholder={!night.youtube_url}
                      title={night.title}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </PublicShell>
  );
}
