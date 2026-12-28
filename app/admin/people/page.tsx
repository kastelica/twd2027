import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";
import { addMember, importMemberCsv } from "@/lib/admin-actions";
import { listMembersWithUsage, listPeople } from "@/lib/queries";
import { PERSON_ROLES } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function PeoplePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; role?: string }>;
}) {
  const { q, role } = await searchParams;
  const [people, members] = await Promise.all([
    listPeople({ q, role }),
    listMembersWithUsage(),
  ]);
  const usageByEmail = new Map(members.map((member) => [member.email, member]));

  return (
    <AdminShell>
      <h1>People</h1>
      <form className="filters" method="get">
        <input name="q" placeholder="Search name, email, city" defaultValue={q ?? ""} />
        <select name="role" defaultValue={role ?? ""}>
          <option value="">All roles</option>
          {PERSON_ROLES.map((item) => (
            <option key={item} value={item}>
              {item.replace("_", " ")}
            </option>
          ))}
        </select>
        <button type="submit">Filter</button>
      </form>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>City</th>
              <th>Roles</th>
              <th>Tier</th>
              <th>Free sessions this month</th>
            </tr>
          </thead>
          <tbody>
            {people.map((person) => {
              const member = usageByEmail.get(person.email);
              return (
                <tr key={person.id}>
                  <td>
                    <Link href={`/admin/people/${person.id}`}>
                      {person.name || "No name"}
                    </Link>
                  </td>
                  <td>{person.email}</td>
                  <td>{person.city}</td>
                  <td>{person.roles.join(", ")}</td>
                  <td>{member ? `${member.plan} · ${member.status}` : person.member_tier}</td>
                  <td>{member ? `${member.free_nights_used} of 2` : ""}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h2>Members</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Email</th>
              <th>Name</th>
              <th>Plan</th>
              <th>Status</th>
              <th>Free sessions this month</th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <tr key={member.id}>
                <td>{member.email}</td>
                <td>{member.name}</td>
                <td>{member.plan}</td>
                <td>{member.status}</td>
                <td>{member.free_nights_used} of 2</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Add a member</h2>
      <form className="form-grid" action={addMember}>
        <div>
          <label htmlFor="member-name">Name</label>
          <input id="member-name" name="name" />
        </div>
        <div>
          <label htmlFor="member-email">Email</label>
          <input id="member-email" name="email" type="email" required />
        </div>
        <div>
          <label htmlFor="member-plan">Plan</label>
          <select id="member-plan" name="plan" defaultValue="monthly">
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
        </div>
        <div>
          <button type="submit">Save member</button>
        </div>
      </form>

      <h2>Import Eventship emails</h2>
      <form className="form-grid" action={importMemberCsv}>
        <div>
          <label htmlFor="member-csv">Paste emails from the Eventship export</label>
          <textarea id="member-csv" name="csv" required />
        </div>
        <div>
          <label htmlFor="import-plan">Plan</label>
          <select id="import-plan" name="plan" defaultValue="monthly">
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
        </div>
        <div>
          <button type="submit">Import members</button>
        </div>
      </form>
    </AdminShell>
  );
}
