import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";
import { assignNightHost, saveNight } from "@/lib/admin-actions";
import { formatNightShort } from "@/lib/format";
import { listHosts, listNights, listTopics, listVenues } from "@/lib/queries";
import { rsvpCounts } from "@/lib/rsvp-lifecycle";
import { adminNightPath } from "@/lib/slugs";

export const dynamic = "force-dynamic";

export default async function AdminNightsPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string; error?: string }>;
}) {
  const { city, error } = await searchParams;
  const [nights, venues, hosts, topics] = await Promise.all([
    listNights({ city }),
    listVenues(),
    listHosts(),
    listTopics(),
  ]);
  const counts = await Promise.all(
    nights.map(async (night) => {
      try {
        return [night.id, await rsvpCounts(night.id)] as const;
      } catch {
        return [night.id, { going: night.rsvp_count, waitlist: 0, capacity: night.capacity }] as const;
      }
    }),
  );
  const countsById = new Map(counts);

  return (
    <AdminShell>
      <h1>Sessions</h1>
      {error === "host" ? <p>The host did not save. Try again.</p> : null}
      <form className="filters" method="get">
        <input name="city" placeholder="City" defaultValue={city ?? ""} />
        <button type="submit">Filter</button>
      </form>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>When</th>
              <th>Trial</th>
              <th>Title</th>
              <th>City</th>
              <th>Venue</th>
              <th>Host</th>
              <th>Going</th>
              <th>Waitlist</th>
            </tr>
          </thead>
          <tbody>
            {nights.map((night) => (
              <tr className="admin-night-row" key={night.id}>
                <td>
                  <Link href={adminNightPath(night)}>
                    {formatNightShort(night.starts_at, night.city)}
                  </Link>
                </td>
                <td>{night.is_trial ? "trial" : ""}</td>
                <td>
                  <Link href={adminNightPath(night)}>{night.title}</Link>
                  {night.is_example ? " · example" : ""}
                </td>
                <td>{night.city}</td>
                <td>{night.venue_name}</td>
                <td>
                  <form action={assignNightHost}>
                    <input type="hidden" name="id" value={night.id} />
                    <select
                      key={`${night.id}:${night.host_person_id ?? ""}`}
                      name="host_person_id"
                      defaultValue={night.host_person_id ?? ""}
                      aria-label={`Host for ${night.title}`}
                    >
                      <option value="">None yet</option>
                      {hosts.map((host) => (
                        <option key={host.person_id} value={host.person_id}>
                          {host.name}
                        </option>
                      ))}
                      {night.host_person_id && !hosts.some((host) => host.person_id === night.host_person_id) ? (
                        <option value={night.host_person_id}>{night.host_name || "Saved host"}</option>
                      ) : null}
                    </select>
                    {night.host_name ? <p>{night.host_name}</p> : null}
                    <button type="submit">Save host</button>
                  </form>
                </td>
                <td>
                  {countsById.get(night.id)?.going ?? 0} of {night.capacity}
                </td>
                <td>{countsById.get(night.id)?.waitlist ?? 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Add a session</h2>
      <NightFields venues={venues} hosts={hosts} topics={topics} />
    </AdminShell>
  );
}

function NightFields({
  venues,
  hosts,
  topics,
}: {
  venues: { id: string; name: string }[];
  hosts: { person_id: string; name: string }[];
  topics: { id: string; title: string }[];
}) {
  return (
    <form className="form-grid" action={saveNight}>
      <div>
        <label htmlFor="topic_id">Topic</label>
        <select id="topic_id" name="topic_id" required defaultValue="">
          <option value="">Choose a topic</option>
          {topics.map((topic) => (
            <option key={topic.id} value={topic.id}>
              {topic.title}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="city">City</label>
        <input id="city" name="city" defaultValue="San Diego" required />
      </div>
      <div>
        <label htmlFor="starts_at">Date and time, local to the city</label>
        <input id="starts_at" name="starts_at" type="datetime-local" required />
      </div>
      <div>
        <label htmlFor="venue_id">Venue</label>
        <select id="venue_id" name="venue_id" defaultValue="">
          <option value="">None yet</option>
          {venues.map((venue) => (
            <option key={venue.id} value={venue.id}>
              {venue.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="host_person_id">Host</label>
        <select id="host_person_id" name="host_person_id" defaultValue="">
          <option value="">None yet</option>
          {hosts.map((host) => (
            <option key={host.person_id} value={host.person_id}>
              {host.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="ticket_url">Ticket or RSVP URL</label>
        <input id="ticket_url" name="ticket_url" placeholder="https://" />
      </div>
      <div>
        <label htmlFor="notes">Notes</label>
        <textarea id="notes" name="notes" />
      </div>
      <label>
        <input type="checkbox" name="is_trial" /> Private trial
      </label>
      <label>
        <input type="checkbox" name="venue_tbc" defaultChecked /> Venue TBC
      </label>
      <div>
        <button type="submit">Save session</button>
      </div>
    </form>
  );
}
