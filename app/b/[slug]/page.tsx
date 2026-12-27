import { PublicShell } from "@/components/PublicShell";
import { CONTACT_EMAIL } from "@/lib/site";

export default async function BusinessSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <PublicShell>
      <section className="band band-ink">
        <div className="wrap stack">
          <h1>TWD for teams</h1>
          <p className="lede measure">
            Personalized team links still belong to the current site. They will
            keep this path when that page moves here.
          </p>
        </div>
      </section>
      <section className="band">
        <div className="wrap split">
          <h2>This link</h2>
          <div className="stack measure">
            <p>
              <code>/b/{slug}</code> is a team link. Open it on the current site
              for now.
            </p>
            <p>
              <a href={`https://thinkingwhiledrinking.org/b/${encodeURIComponent(slug)}`}>
                Open this link on the current site
              </a>
            </p>
          </div>
        </div>
      </section>
      <section className="band band-alt">
        <div className="wrap split">
          <h2>Ask HQ</h2>
          <p className="measure">
            Write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> if
            the old link does not open.
          </p>
        </div>
      </section>
    </PublicShell>
  );
}
