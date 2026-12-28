import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";
import { isAdmin } from "@/lib/auth";

export async function AdminShell({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect("/admin/login");
  return (
    <div className="admin-shell">
      <header className="admin-header">
        <Link className="admin-brand" href="/admin">
          TWD admin
        </Link>
        <nav className="admin-nav">
          <Link href="/admin/people">People</Link>
          <Link href="/admin/hosts">Hosts</Link>
          <Link href="/admin/candidates">Candidates</Link>
          <Link href="/admin/venues">Venues</Link>
          <Link href="/admin/sessions">Sessions</Link>
          <Link href="/admin/topics">Topics</Link>
          <Link href="/admin/settings">Settings</Link>
          <Link href="/">Site</Link>
        </nav>
      </header>
      <div className="admin-main">{children}</div>
      <SiteFooter />
    </div>
  );
}
