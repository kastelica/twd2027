import { AdminShell } from "@/components/AdminShell";
import { hireCandidate, saveCandidate } from "@/lib/admin-actions";
import { requireSupabase } from "@/lib/db";

export const dynamic = "force-dynamic";

const STATUSES = ["new", "reviewing", "interview", "trial", "hired", "passed"];

export default async function CandidatesPage() {
  const { data, error } = await requireSupabase()
    .from("host_candidates")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  const rows = data ?? [];

  return (
    <AdminShell>
      <h1>Candidates</h1>
      <p>
        <a href="/api/admin/candidates">Export CSV</a>
      </p>
      {rows.length === 0 ? <p>No candidates yet.</p> : null}
      {rows.map((row) => (
        <form className="form-grid application-card" action={saveCandidate} key={String(row.id)}>
          <input type="hidden" name="id" value={String(row.id)} />
          <p>
            <strong>{String(row.name)}</strong> · {String(row.email)} · {String(row.phone)}
          </p>
          <p>
            {String(row.neighborhood)}
            {row.thu_evenings ? " · Thursday evenings" : ""}
            {row.sun_afternoons ? " · Sunday afternoons" : ""}
          </p>
          <p>{String(row.why_host)}</p>
          {row.group_link ? <p>{String(row.group_link)}</p> : null}
          {row.video_link ? <p>{String(row.video_link)}</p> : null}
          {row.heard_about ? <p>Heard about it: {String(row.heard_about)}</p> : null}
          <div>
            <label htmlFor={`status-${row.id}`}>Status</label>
            <select id={`status-${row.id}`} name="status" defaultValue={String(row.status)}>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`notes-${row.id}`}>Notes</label>
            <textarea id={`notes-${row.id}`} name="notes" defaultValue={String(row.notes ?? "")} />
          </div>
          <div>
            <button type="submit">Save</button>
          </div>
          <button formAction={hireCandidate} type="submit">
            Hire
          </button>
        </form>
      ))}
    </AdminShell>
  );
}
