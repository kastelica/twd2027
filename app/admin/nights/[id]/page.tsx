import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { saveNight } from "@/lib/admin-actions";
import { toDatetimeLocal } from "@/lib/format";
import { getNight, listDecks, listHosts, listRsvps, listVenues } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminNightPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const night = await getNight(id);
  if (!night) notFound();
  const [venues, hosts, decks, rsvps] = await Promise.all([
    listVenues(),
    listHosts(),
    listDecks(),
    listRsvps(id),
  ]);

  return (
    <AdminShell>
      <h1>{night.title}</h1>
      <p>
        Guest page: <Link href={`/g/${night.guest_code}`}>/g/{night.guest_code}</Link>
      </p>
      <p>
        Deck:{" "}
        <Link href={`/deck/${night.id}?k=${night.host_key}`}>
          /deck/{night.id}?k={night.host_key}
        </Link>
      </p>
      <p>
        Host notes:{" "}
        <Link href={`/notes/${night.id}?k=${night.host_key}`}>
          /notes/{night.id}?k={night.host_key}
        </Link>
      </p>
      <form className="form-grid" action={saveNight}>
        <input type="hidden" name="id" value={night.id} />
        <div>
          <label htmlFor="title">Title</label>
          <input id="title" name="title" defaultValue={night.title} required />
        </div>
        <div>
          <label htmlFor="city">City</label>
          <input id="city" name="city" defaultValue={night.city} required />
        </div>
        <div>
          <label htmlFor="starts_at">Date and time, Pacific</label>
          <input
            id="starts_at"
            name="starts_at"
            type="datetime-local"
            defaultValue={toDatetimeLocal(night.starts_at)}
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
          <label htmlFor="deck_id">Deck</label>
          <select id="deck_id" name="deck_id" defaultValue={night.deck_id ?? ""}>
            <option value="">None yet</option>
            {decks.map((deck) => (
              <option key={deck.id} value={deck.id}>
                {deck.topic}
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
          <input type="checkbox" name="is_example" defaultChecked={night.is_example} /> Example
          listing
        </label>
        <div>
          <button type="submit">Save night</button>
        </div>
      </form>

      <h2>RSVPs</h2>
      {rsvps.length === 0 ? <p>None yet.</p> : null}
      <ul>
        {rsvps.map((rsvp) => (
          <li key={rsvp.id}>
            {rsvp.name} · {rsvp.email}
          </li>
        ))}
      </ul>
    </AdminShell>
  );
}
