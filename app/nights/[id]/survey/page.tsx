import { notFound } from "next/navigation";
import { PublicShell } from "@/components/PublicShell";
import { SurveyForm } from "@/components/SurveyForm";
import { formatNightWhen } from "@/lib/format";
import { getNight } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function SurveyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const night = await getNight(id);
  if (!night || night.is_trial) notFound();

  return (
    <PublicShell>
      <section className="band">
        <div className="wrap wrap-narrow stack">
          <h1>After the night</h1>
          <p className="lede">{night.title}</p>
          <p className="muted">
            {formatNightWhen(night.starts_at, night.city)} · {night.city}
          </p>
          <p>Three short questions. No account.</p>
          <SurveyForm nightId={night.id} />
        </div>
      </section>
    </PublicShell>
  );
}
