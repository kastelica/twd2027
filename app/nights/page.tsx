import Link from "next/link";
import { PublicShell } from "@/components/PublicShell";
import { formatNightWhen } from "@/lib/format";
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
          <p>
            San Diego is first. Other cities come later, once the local nights
            are regular.
          </p>
          {cities.length > 1 ? (
            <p>
              {cities.map((name) => (
                <span key={name}>
                  {name === city ? (
                    <strong>{name}</strong>
                  ) : (
                    <Link href={`/nights?city=${encodeURIComponent(name)}`}>{name}</Link>
                  )}{" "}
                </span>
              ))}
            </p>
          ) : (
            <p>{city}</p>
          )}
          {nights.length === 0 ? (
            <p>No upcoming nights in {city} yet.</p>
          ) : (
            <ul className="night-list">
              {nights.map((night) => (
                <li key={night.id}>
                  <Link href={`/nights/${night.id}`}>
                    <div className="night-title">{night.title}</div>
                    <div>{formatNightWhen(night.starts_at)}</div>
                    <div className="muted">
                      {night.venue_name ?? "Venue to be announced"}
                      {night.host_name ? ` · ${night.host_name}` : ""}
                      {night.is_example ? " · example listing" : ""}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </PublicShell>
  );
}
