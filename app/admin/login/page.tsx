import { AdminLoginForm } from "@/components/AdminLoginForm";
import { adminConfigured } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default function AdminLoginPage() {
  return (
    <div className="guest">
      <h1>Admin</h1>
      {adminConfigured() ? (
        <AdminLoginForm />
      ) : (
        <p>Set ADMIN_PASSWORD in the environment, then reload this page.</p>
      )}
    </div>
  );
}
