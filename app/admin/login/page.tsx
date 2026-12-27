import { AdminLoginForm } from "@/components/AdminLoginForm";
import { adminConfigured } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  return (
    <div className="guest">
      <h1>Admin</h1>
      {(await adminConfigured()) ? (
        <AdminLoginForm />
      ) : (
        <p>Admin sign-in is not set up yet. Set ADMIN_PASSWORD.</p>
      )}
    </div>
  );
}
