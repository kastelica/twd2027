import { AdminShell } from "@/components/AdminShell";
import { saveHost } from "@/lib/admin-actions";
import { listHosts } from "@/lib/queries";
import { HOST_STATUSES } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HostsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const hosts = await listHosts(status);

  return (
    <AdminShell>
      <h1>Hosts</h1>
      <form className="filters" method="get">
        <select name="status" defaultValue={status ?? ""}>
          <option value="">All stages</option>
          {HOST_STATUSES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <button type="submit">Filter</button>
      </form>
      {hosts.map((host) => (
        <form className="form-grid" action={saveHost} key={host.person_id} style={{ marginBottom: "1.5rem" }}>
          <input type="hidden" name="person_id" value={host.person_id} />
          <h2>
            {host.name} · {host.email}
          </h2>
          <div>
            <label htmlFor={`status-${host.person_id}`}>Stage</label>
            <select
              id={`status-${host.person_id}`}
              name="status"
              defaultValue={host.status}
            >
              {HOST_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`night-${host.person_id}`}>Regular night</label>
            <input
              id={`night-${host.person_id}`}
              name="regular_night"
              defaultValue={host.regular_night}
            />
          </div>
          <div>
            <label htmlFor={`notes-${host.person_id}`}>Notes</label>
            <textarea
              id={`notes-${host.person_id}`}
              name="notes"
              defaultValue={host.notes}
            />
          </div>
          <div>
            <button type="submit">Save host</button>
          </div>
        </form>
      ))}
    </AdminShell>
  );
}
