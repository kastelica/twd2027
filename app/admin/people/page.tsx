import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";
import { listPeople } from "@/lib/queries";
import { PERSON_ROLES } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function PeoplePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; role?: string }>;
}) {
  const { q, role } = await searchParams;
  const people = await listPeople({ q, role });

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
            </tr>
          </thead>
          <tbody>
            {people.map((person) => (
              <tr key={person.id}>
                <td>
                  <Link href={`/admin/people/${person.id}`}>
                    {person.name || "No name"}
                  </Link>
                </td>
                <td>{person.email}</td>
                <td>{person.city}</td>
                <td>{person.roles.join(", ")}</td>
                <td>{person.member_tier}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
