import Link from "next/link";
import { NightRow } from "@/components/NightRow";
import { PublicShell } from "@/components/PublicShell";
import { withNightQuestions } from "@/lib/night-list";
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
  const listed = await withNightQuestions(nights);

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
              {listed.map(({ night, questions }) => (
                <NightRow
                  key={night.id}
                  night={night}
                  questions={questions}
                  showStill
                />
              ))}
            </ul>
          )}
        </div>
      </section>
    </PublicShell>
  );
}
