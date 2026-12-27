import { AdminShell } from "@/components/AdminShell";
import { saveHost, saveHostApplication } from "@/lib/admin-actions";
import { listHostApplications, listHosts } from "@/lib/queries";
import { APPLICATION_STATUSES, HOST_STATUSES } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HostsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const [applications, hosts] = await Promise.all([
    listHostApplications(status),
    listHosts(),
  ]);

  return (
    <AdminShell>
      <h1>Hosts</h1>
      <h2>Applications</h2>
      <form className="filters" method="get">
        <select name="status" defaultValue={status ?? ""}>
          <option value="">All statuses</option>
          {APPLICATION_STATUSES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <button type="submit">Filter</button>
      </form>
      {applications.length === 0 ? <p>No host applications yet.</p> : null}
      {applications.map((application) => (
        <form
          className="form-grid application-card"
          action={saveHostApplication}
          key={application.id}
        >
          <input type="hidden" name="id" value={application.id} />
          <h3>
            {application.name} · {application.email}
          </h3>
          <p className="muted">
            {application.city}
            {application.phone ? ` · ${application.phone}` : ""}
            {application.thursday_evenings ? " · Thursday evenings" : ""}
            {application.sunday_afternoons ? " · Sunday afternoons" : ""}
          </p>
          {application.topic_from ? <p>Came from: {application.topic_from}</p> : null}
          <p>{application.why_host}</p>
          {application.experience ? <p>Experience: {application.experience}</p> : null}
          {application.link ? (
            <p>
              <a href={application.link}>{application.link}</a>
            </p>
          ) : null}
          {application.heard_about ? <p>Heard about TWD: {application.heard_about}</p> : null}
          <div>
            <label htmlFor={`app-status-${application.id}`}>Status</label>
            <select
              id={`app-status-${application.id}`}
              name="status"
              defaultValue={application.status}
            >
              {APPLICATION_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`app-notes-${application.id}`}>Notes</label>
            <textarea
              id={`app-notes-${application.id}`}
              name="notes"
              defaultValue={application.notes}
            />
          </div>
          <div>
            <button type="submit">Save application</button>
          </div>
        </form>
      ))}

      <h2>City hosts</h2>
      {hosts.map((host) => (
        <form className="form-grid" action={saveHost} key={host.person_id} style={{ marginBottom: "1.5rem" }}>
          <input type="hidden" name="person_id" value={host.person_id} />
          <h3>
            {host.name} · {host.email}
          </h3>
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
