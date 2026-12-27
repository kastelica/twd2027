import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/AdminLoginForm";
import { adminConfigured, previewAdminOpen } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  if (await previewAdminOpen()) redirect("/admin");
  return (
    <div className="guest">
      <h1>Admin</h1>
      {(await adminConfigured()) ? (
        <AdminLoginForm />
      ) : (
        <p>Admin sign-in is not set up yet.</p>
      )}
    </div>
  );
}
