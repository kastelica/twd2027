import { PublicShell } from "@/components/PublicShell";

export default async function BusinessSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <PublicShell>
      <section className="band">
        <div className="wrap stack">
          <h1>TWD for teams</h1>
          <p>
            Personalized team links like <code>/b/{slug}</code> still belong to
            the current site. They will keep this path when that page moves
            here.
          </p>
          <p>
            <a href={`https://thinkingwhiledrinking.org/b/${encodeURIComponent(slug)}`}>
              Open this link on the current site
            </a>
          </p>
        </div>
      </section>
    </PublicShell>
  );
}
