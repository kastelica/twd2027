import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/PublicShell";
import { RecapForm } from "@/components/RecapForm";
import { isAdmin } from "@/lib/auth";
import { formatNightWhen } from "@/lib/format";
import { getHostByPersonId } from "@/lib/host-public";
import { getNight, listNightRecaps } from "@/lib/queries";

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
  const host = await getHostByPersonId(night.host_person_id);
  const recaps = await listNightRecaps(night.id);
  const note = recaps[0]?.how_it_went ?? "";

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
          {host ? <p>Host: {host.display_name}</p> : <p>Host announced soon</p>}
          {note ? <p>{note}</p> : null}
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
