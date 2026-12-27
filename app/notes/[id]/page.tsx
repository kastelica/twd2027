import { NotesApp } from "@/components/NotesApp";
import { PublicShell } from "@/components/PublicShell";
import { isAdmin } from "@/lib/auth";
import { getNight } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function NotesPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ k?: string }>;
}) {
  const { id } = await params;
  const { k } = await searchParams;
  const night = await getNight(id);
  const admin = await isAdmin();
  if (!night || (!admin && k !== night.host_key)) {
    return (
      <PublicShell>
        <section className="band band-ink">
          <div className="wrap stack">
            <h1>Host notes</h1>
            <p className="lede">Open the host notes link from admin.</p>
          </div>
        </section>
      </PublicShell>
    );
  }
  return (
    <PublicShell>
      <section className="band">
        <div className="wrap">
          <NotesApp nightId={night.id} hostKey={night.host_key} />
        </div>
      </section>
    </PublicShell>
  );
}
