import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/PublicShell";
import { RecapForm } from "@/components/RecapForm";
import { isAdmin } from "@/lib/auth";
import { formatNightWhen } from "@/lib/format";
import { getNight } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function RecapPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ k?: string }>;
}) {
  const { id } = await params;
  const { k } = await searchParams;
  const night = await getNight(id);
  if (!night) notFound();
  const admin = await isAdmin();
  const allowed = admin || k === night.host_key;

  return (
    <PublicShell>
      <section className="band band-ink">
        <div className="wrap stack">
          <h1>Night recap</h1>
          <p className="lede">
            {night.title} · {formatNightWhen(night.starts_at, night.city)}
          </p>
        </div>
      </section>
      <section className="band">
        <div className="wrap wrap-narrow stack">
          {allowed ? (
            <>
              <p className="measure">
                Count the room, say how it went, and note anything to fix. Send
                this the day after the night.
              </p>
              <div className="rsvp-card recap-card">
                <RecapForm nightId={night.id} hostKey={admin ? "" : night.host_key} />
              </div>
            </>
          ) : (
            <p>Open the host recap link from admin.</p>
          )}
          <p>
            <Link href="/host/playbook">Host playbook</Link>
          </p>
        </div>
      </section>
    </PublicShell>
  );
}
