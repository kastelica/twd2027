import { NightRow } from "@/components/NightRow";
import { PublicShell } from "@/components/PublicShell";
import { isPublicCity } from "@/lib/cities";
import { withNightQuestions } from "@/lib/night-list";
import { listUpcomingNights } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Nights",
  alternates: { canonical: "/nights" },
};

export default async function NightsPage() {
  const nights = (await listUpcomingNights()).filter((night) => isPublicCity(night.city));
  const listed = await withNightQuestions(nights);

  return (
    <PublicShell>
      <section className="band band-ink">
        <div className="wrap stack">
          <h1>Nights</h1>
          <p className="lede measure">
            San Diego. Thursday nights run 7 to 9 PM. Sunday afternoons run 2 to
            4 PM. Each night has its own topic.
          </p>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          {nights.length === 0 ? (
            <p>No upcoming nights yet.</p>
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
