import { notFound } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { savePersonNotes } from "@/lib/admin-actions";
import { getPerson } from "@/lib/queries";
import { listPersonRsvps } from "@/lib/rsvp-lifecycle";
import { PERSON_ROLES } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function PersonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const person = await getPerson(id);
  if (!person) notFound();
  const history = await listPersonRsvps(person.id).catch(() => []);

  return (
    <AdminShell>
      <h1>{person.name || person.email}</h1>
      <p>{person.email}</p>
      <p>{person.city}</p>
      <form className="form-grid" action={savePersonNotes}>
        <input type="hidden" name="id" value={person.id} />
        <div>
          <p>Roles</p>
          {PERSON_ROLES.map((role) => (
            <label key={role}>
              <input
                type="checkbox"
                name={`role_${role}`}
                defaultChecked={person.roles.includes(role)}
              />{" "}
              {role.replace("_", " ")}
            </label>
          ))}
        </div>
        <div>
          <label htmlFor="member_tier">Member tier</label>
          <input
            id="member_tier"
            name="member_tier"
            defaultValue={person.member_tier}
            placeholder="Optional, for a paid member"
          />
        </div>
        <div>
          <label htmlFor="notes">Notes</label>
          <textarea id="notes" name="notes" defaultValue={person.notes} />
        </div>
        <div>
          <button type="submit">Save</button>
        </div>
      </form>
      <h2>RSVP history</h2>
      {history.length === 0 ? <p>No RSVPs yet.</p> : null}
      <ul>
        {history.map((row) => (
          <li key={`${row.night_id}-${row.created_at}`}>
            {row.title} · {row.status}
            {row.member_free ? " · member session" : ""}
          </li>
        ))}
      </ul>
    </AdminShell>
  );
}
