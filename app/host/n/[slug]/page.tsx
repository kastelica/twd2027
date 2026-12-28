import Link from "next/link";
import { HostRoster } from "@/components/HostRoster";
import { PublicShell } from "@/components/PublicShell";
import { formatNightWhen } from "@/lib/format";
import { getNight } from "@/lib/queries";
import { listNightRoster } from "@/lib/rsvp-lifecycle";
import { deckPath } from "@/lib/slugs";
import { saveHostRecap } from "@/lib/admin-actions";

export const dynamic = "force-dynamic";

export default async function HostNightPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ k?: string }>;
}) {
  const { slug } = await params;
  const { k } = await searchParams;
  const night = await getNight(slug);
  if (!night || !k || k !== night.host_key) {
    return (
      <PublicShell>
        <section className="band band-ink">
          <div className="wrap stack">
            <h1>Host night</h1>
            <p className="lede">Open the host link from admin.</p>
          </div>
        </section>
      </PublicShell>
    );
  }
  const guests = await listNightRoster(night.id);

  return (
    <PublicShell>
      <section className="band band-ink">
        <div className="wrap stack">
          <h1>{night.title}</h1>
          <p className="lede">{formatNightWhen(night.starts_at, night.city)}</p>
          <p>
            <Link href={`${deckPath(night)}?k=${encodeURIComponent(night.host_key)}`}>Run the deck</Link>
          </p>
        </div>
      </section>
      <section className="band">
        <div className="wrap stack">
          <h2>Roster</h2>
          <HostRoster nightId={night.id} hostKey={night.host_key} guests={guests} />
        </div>
      </section>
      <section className="band band-alt">
        <div className="wrap stack">
          <h2>After the night</h2>
          <form className="form-grid" action={saveHostRecap}>
            <input type="hidden" name="nightId" value={night.id} />
            <input type="hidden" name="hostKey" value={night.host_key} />
            <div>
              <label htmlFor="headcount">Headcount</label>
              <input id="headcount" name="headcount" type="number" min="0" defaultValue={night.attendance_count ?? ""} />
            </div>
            <div>
              <label htmlFor="howItWent">How it went</label>
              <textarea id="howItWent" name="howItWent" required />
            </div>
            <button type="submit">Save recap</button>
          </form>
        </div>
      </section>
    </PublicShell>
  );
}
