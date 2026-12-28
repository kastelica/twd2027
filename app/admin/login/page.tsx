import { AdminLoginForm } from "@/components/AdminLoginForm";
import { PublicShell } from "@/components/PublicShell";
import { adminConfigured } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  return (
    <PublicShell>
      <section className="band band-ink">
        <div className="wrap wrap-narrow stack">
          <h1>Admin</h1>
          <p className="lede">Sign in to run sessions, hosts, and topics.</p>
        </div>
      </section>
      <section className="band">
        <div className="wrap wrap-narrow">
          <div className="detail-block">
            {(await adminConfigured()) ? (
              <AdminLoginForm />
            ) : (
              <p>Admin sign-in is not set up yet. Set ADMIN_PASSWORD.</p>
            )}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
