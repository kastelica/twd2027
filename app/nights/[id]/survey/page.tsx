import { notFound } from "next/navigation";
import { PublicShell } from "@/components/PublicShell";
import { SurveyForm } from "@/components/SurveyForm";
import { formatNightWhen } from "@/lib/format";
import { isPublicNight } from "@/lib/cities";
import { getNight } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function SurveyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const night = await getNight(id);
  if (!night || !isPublicNight(night)) notFound();

  return (
    <PublicShell>
      <section className="band band-ink">
        <div className="wrap wrap-narrow stack">
          <h1>After the night</h1>
          <p className="lede">{night.title}</p>
          <p>
            {formatNightWhen(night.starts_at, night.city)} · {night.city}
          </p>
        </div>
      </section>
      <section className="band">
        <div className="wrap wrap-narrow stack">
          <p>Three short questions. No account.</p>
          <div className="detail-block">
            <SurveyForm nightId={night.id} />
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
