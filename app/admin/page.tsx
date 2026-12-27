import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";
import { listHosts, listNights, listPeople, listVenues } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  const [people, hosts, venues, nights] = await Promise.all([
    listPeople({}),
    listHosts(),
    listVenues(),
    listNights({ upcoming: true }),
  ]);

  return (
    <AdminShell>
      <h1>Operations</h1>
      <p>
        {people.length} people · {hosts.length} hosts · {venues.length} venues ·{" "}
        {nights.length} upcoming nights
      </p>
      <p>
        <Link href="/admin/people">People</Link>
        {" · "}
        <Link href="/admin/hosts">Hosts</Link>
        {" · "}
        <Link href="/admin/venues">Venues</Link>
        {" · "}
        <Link href="/admin/nights">Nights</Link>
        {" · "}
        <Link href="/admin/topics">Topics</Link>
      </p>
    </AdminShell>
  );
}
