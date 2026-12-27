import { NotesApp } from "@/components/NotesApp";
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
      <div className="guest">
        <h1>Host notes</h1>
        <p>Open the host notes link from admin.</p>
      </div>
    );
  }
  return <NotesApp nightId={night.id} hostKey={night.host_key} />;
}
