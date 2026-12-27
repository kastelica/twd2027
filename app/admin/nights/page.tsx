import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";
import { saveNight } from "@/lib/admin-actions";
import { formatNightShort } from "@/lib/format";
import { listDecks, listHosts, listNights, listVenues } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminNightsPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string }>;
}) {
  const { city } = await searchParams;
  const [nights, venues, hosts, decks] = await Promise.all([
    listNights({ city }),
    listVenues(),
    listHosts(),
    listDecks(),
  ]);

  return (
    <AdminShell>
      <h1>Nights</h1>
      <form className="filters" method="get">
        <input name="city" placeholder="City" defaultValue={city ?? ""} />
        <button type="submit">Filter</button>
      </form>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>When</th>
              <th>Title</th>
              <th>City</th>
              <th>Venue</th>
              <th>Host</th>
              <th>RSVPs</th>
            </tr>
          </thead>
          <tbody>
            {nights.map((night) => (
              <tr key={night.id}>
                <td>{formatNightShort(night.starts_at)}</td>
                <td>
                  <Link href={`/admin/nights/${night.id}`}>{night.title}</Link>
                  {night.is_example ? " · example" : ""}
                </td>
                <td>{night.city}</td>
                <td>{night.venue_name}</td>
                <td>{night.host_name}</td>
                <td>{night.rsvp_count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Add a night</h2>
      <NightFields venues={venues} hosts={hosts} decks={decks} />
    </AdminShell>
  );
}

function NightFields({
  venues,
  hosts,
  decks,
}: {
  venues: { id: string; name: string }[];
  hosts: { person_id: string; name: string }[];
  decks: { id: string; topic: string }[];
}) {
  return (
    <form className="form-grid" action={saveNight}>
      <div>
        <label htmlFor="title">Title</label>
        <input id="title" name="title" required />
      </div>
      <div>
        <label htmlFor="city">City</label>
        <input id="city" name="city" defaultValue="San Diego" required />
      </div>
      <div>
        <label htmlFor="starts_at">Date and time, Pacific</label>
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
        <label htmlFor="deck_id">Deck</label>
        <select id="deck_id" name="deck_id" defaultValue="">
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
        <input id="ticket_url" name="ticket_url" placeholder="https://" />
      </div>
      <div>
        <label htmlFor="notes">Notes</label>
        <textarea id="notes" name="notes" />
      </div>
      <label>
        <input type="checkbox" name="is_example" /> Example listing
      </label>
      <div>
        <button type="submit">Save night</button>
      </div>
    </form>
  );
}
