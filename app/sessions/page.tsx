import { NightRow } from "@/components/NightRow";
import { PublicShell } from "@/components/PublicShell";
import { isPublicCity } from "@/lib/cities";
import { withNightQuestions } from "@/lib/night-list";
import { getHostByPersonId } from "@/lib/host-public";
import { listUpcomingNights } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Sessions",
  alternates: { canonical: "/sessions" },
};

export default async function NightsPage() {
  const nights = (await listUpcomingNights()).filter((night) => isPublicCity(night.city));
  const listed = await withNightQuestions(nights);
  const hosts = await Promise.all(listed.map(({ night }) => getHostByPersonId(night.host_person_id)));

  return (
    <PublicShell>
      <section className="band">
        <div className="wrap stack">
          <h1>Sessions</h1>
          <p className="lede measure">
            San Diego. Thursday sessions run 7 to 9 PM. Sunday afternoons run 2 to
            4 PM. Each session has its own topic.
          </p>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          {nights.length === 0 ? (
            <p>No upcoming sessions yet.</p>
          ) : (
            <ul className="night-list">
              {listed.map(({ night, questions }, index) => {
                const host = hosts[index];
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
        </div>
      </section>
    </PublicShell>
  );
}
