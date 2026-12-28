import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { emailGoingGuests, resendAdminRsvp, saveNight, updateAdminRsvp } from "@/lib/admin-actions";
import { toDatetimeLocal } from "@/lib/format";
import { getNight, listHosts, listNightRecaps, listRsvps, listSurveyResponses, listTopics, listVenues } from "@/lib/queries";
import { deckPath, nightPath, notesPath } from "@/lib/slugs";

export const dynamic = "force-dynamic";

export default async function AdminNightPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const night = await getNight(id);
  if (!night) notFound();
  const [venues, hosts, topics, rsvps, surveys, recaps] = await Promise.all([
    listVenues(),
    listHosts(),
    listTopics(),
    listRsvps(night.id),
    listSurveyResponses(night.id),
    listNightRecaps(night.id),
  ]);

  return (
    <AdminShell>
      <h1>{night.title}</h1>
      <div className="admin-links">
        <Link href={nightPath(night, "/survey")}>Survey</Link>
        <Link href={deckPath(night)}>Start slideshow</Link>
        <Link href={nightPath(night)}>Session page</Link>
        <Link href="/host/playbook">Host playbook</Link>
        <Link href={nightPath(night, "/recap")}>Recap form</Link>
      </div>
      <p>
        Host notes:{" "}
        <Link href={`${notesPath(night)}?k=${night.host_key}`}>
          {notesPath(night)}?k={night.host_key}
        </Link>
      </p>
      <p>
        Host recap:{" "}
        <Link href={`${nightPath(night, "/recap")}?k=${night.host_key}`}>
          {nightPath(night, "/recap")}?k={night.host_key}
        </Link>
      </p>
      <form className="form-grid" action={saveNight}>
        <input type="hidden" name="id" value={night.id} />
        <div>
          <label htmlFor="topic_id">Topic</label>
          <select id="topic_id" name="topic_id" defaultValue={night.topic_id ?? ""} required>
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
          <input id="city" name="city" defaultValue={night.city} required />
        </div>
        <div>
          <label htmlFor="starts_at">Date and time, local to the city</label>
          <input
            id="starts_at"
            name="starts_at"
            type="datetime-local"
            defaultValue={toDatetimeLocal(night.starts_at, night.city)}
            required
          />
        </div>
        <div>
          <label htmlFor="venue_id">Venue</label>
          <select id="venue_id" name="venue_id" defaultValue={night.venue_id ?? ""}>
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
          <select
            id="host_person_id"
            name="host_person_id"
            defaultValue={night.host_person_id ?? ""}
          >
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
          <input
            id="ticket_url"
            name="ticket_url"
            defaultValue={night.ticket_url}
            placeholder="https://"
          />
        </div>
        <div>
          <label htmlFor="capacity">Capacity</label>
          <input id="capacity" name="capacity" type="number" min="1" defaultValue={night.capacity} />
        </div>
        <div>
          <label htmlFor="attendance_count">Attendance count</label>
          <input
            id="attendance_count"
            name="attendance_count"
            type="number"
            min="0"
            defaultValue={night.attendance_count ?? ""}
          />
        </div>
        <div>
          <label htmlFor="notes">Notes</label>
          <textarea id="notes" name="notes" defaultValue={night.notes} />
        </div>
        <label>
          <input type="checkbox" name="is_trial" defaultChecked={night.is_trial} /> Private trial
        </label>
        <label>
          <input type="checkbox" name="venue_tbc" defaultChecked={night.venue_tbc} /> Venue TBC
        </label>
        <div>
          <button type="submit">Save session</button>
        </div>
      </form>

      <h2>Recaps</h2>
      {recaps.length === 0 ? <p>No recap yet.</p> : null}
      <ul>
        {recaps.map((recap) => (
          <li key={recap.id}>
            {recap.headcount} people · {recap.how_it_went}
            {recap.anything_to_fix ? ` · ${recap.anything_to_fix}` : ""}
          </li>
        ))}
      </ul>

      <h2>Survey</h2>
      {surveys.length === 0 ? <p>No survey responses yet.</p> : null}
      <ul>
        {surveys.map((response) => (
          <li key={response.id}>
            {response.conversation} · {response.topic_landed} · {response.come_again}
            {response.note ? ` · ${response.note}` : ""}
            {response.email ? ` · ${response.email}` : ""}
          </li>
        ))}
      </ul>

      <h2>RSVPs</h2>
      <p>
        <Link href={`/host/n/${night.slug || night.id}?k=${encodeURIComponent(night.host_key)}`}>
          Host link
        </Link>
        {" · "}
        <a href={`/api/admin/rsvps?night=${encodeURIComponent(night.id)}`}>Export CSV</a>
      </p>
      {rsvps.length === 0 ? <p>None yet.</p> : null}
      <ul className="admin-roster">
        {rsvps.map((rsvp) => (
          <li key={rsvp.person_id || rsvp.id}>
            {rsvp.name} · {rsvp.email} · {rsvp.status}
            <form action={updateAdminRsvp}>
              <input type="hidden" name="nightId" value={night.id} />
              <input type="hidden" name="personId" value={rsvp.person_id || rsvp.id} />
              <select name="status" defaultValue={rsvp.status}>
                <option value="going">going</option>
                <option value="waitlist">waitlist</option>
                <option value="canceled">canceled</option>
                <option value="attended">attended</option>
                <option value="no_show">no_show</option>
              </select>
              <button type="submit">Save status</button>
            </form>
            <form action={resendAdminRsvp}>
              <input type="hidden" name="nightId" value={night.id} />
              <input type="hidden" name="personId" value={rsvp.person_id || rsvp.id} />
              <button type="submit">Resend confirmation</button>
            </form>
          </li>
        ))}
      </ul>
      <h2>Email guests who are going</h2>
      <form className="form-grid" action={emailGoingGuests}>
        <input type="hidden" name="nightId" value={night.id} />
        <div>
          <label htmlFor="blast-subject">Subject</label>
          <input id="blast-subject" name="subject" required />
        </div>
        <div>
          <label htmlFor="blast-body">Message</label>
          <textarea id="blast-body" name="body" required />
        </div>
        <button type="submit">Send</button>
      </form>
    </AdminShell>
  );
}
