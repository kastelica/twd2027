import { AdminShell } from "@/components/AdminShell";
import { saveSettings } from "@/lib/admin-actions";
import { getMembershipUrl, getSetting } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const stored = await getSetting("membership_url");
  const current = await getMembershipUrl();

  return (
    <AdminShell>
      <h1>Settings</h1>
      <p>
        Membership and session tickets live on Eventship. This site does not take
        payment.
      </p>
      {error === "url" ? <p>Enter a full http or https URL, or leave it blank.</p> : null}
      <form className="form-grid" action={saveSettings}>
        <div>
          <label htmlFor="membership_url">Membership URL</label>
          <input
            id="membership_url"
            name="membership_url"
            defaultValue={stored}
            placeholder="https://"
          />
        </div>
        <p className="muted">
          {current
            ? `The membership page currently uses ${current}.`
            : "No membership URL is set. The public page will show a placeholder."}
        </p>
        <div>
          <button type="submit">Save settings</button>
        </div>
      </form>
    </AdminShell>
  );
}
