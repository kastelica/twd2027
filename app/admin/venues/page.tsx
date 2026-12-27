import { AdminShell } from "@/components/AdminShell";
import { saveVenue } from "@/lib/admin-actions";
import { listVenues } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function VenuesPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string }>;
}) {
  const { city } = await searchParams;
  const venues = await listVenues(city);

  return (
    <AdminShell>
      <h1>Venues</h1>
      <form className="filters" method="get">
        <input name="city" placeholder="City" defaultValue={city ?? ""} />
        <button type="submit">Filter</button>
      </form>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>City</th>
              <th>Contact</th>
              <th>Quiet</th>
              <th>Wifi</th>
            </tr>
          </thead>
          <tbody>
            {venues.map((venue) => (
              <tr key={venue.id}>
                <td>
                  {venue.name}
                  {venue.is_example ? " · example" : ""}
                </td>
                <td>{venue.city}</td>
                <td>
                  {venue.contact_name}
                  {venue.contact_email ? ` · ${venue.contact_email}` : ""}
                </td>
                <td>{venue.quiet_enough == null ? "" : venue.quiet_enough ? "yes" : "no"}</td>
                <td>{venue.has_wifi == null ? "" : venue.has_wifi ? "yes" : "no"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Add or update a venue</h2>
      <form className="form-grid" action={saveVenue}>
        <div>
          <label htmlFor="venue-id">Existing venue id, if updating</label>
          <input id="venue-id" name="id" />
        </div>
        <div>
          <label htmlFor="venue-name">Name</label>
          <input id="venue-name" name="name" required />
        </div>
        <div>
          <label htmlFor="venue-city">City</label>
          <input id="venue-city" name="city" defaultValue="San Diego" required />
        </div>
        <div>
          <label htmlFor="contact-name">Contact name</label>
          <input id="contact-name" name="contact_name" />
        </div>
        <div>
          <label htmlFor="contact-email">Contact email</label>
          <input id="contact-email" name="contact_email" type="email" />
        </div>
        <div>
          <label htmlFor="contact-phone">Contact phone</label>
          <input id="contact-phone" name="contact_phone" />
        </div>
        <div>
          <label htmlFor="quiet">Quiet enough</label>
          <select id="quiet" name="quiet_enough" defaultValue="">
            <option value="">Unknown</option>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </div>
        <div>
          <label htmlFor="wifi">Has wifi</label>
          <select id="wifi" name="has_wifi" defaultValue="">
            <option value="">Unknown</option>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </div>
        <div>
          <label htmlFor="venue-notes">Notes</label>
          <textarea id="venue-notes" name="notes" />
        </div>
        <label>
          <input type="checkbox" name="is_example" /> Example venue
        </label>
        <div>
          <button type="submit">Save venue</button>
        </div>
      </form>
    </AdminShell>
  );
}
