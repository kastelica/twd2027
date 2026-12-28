import { redirect } from "next/navigation";
import { AccountPanel } from "@/components/AccountPanel";
import { PublicShell } from "@/components/PublicShell";
import { loadAccount } from "@/lib/account";
import { getSignedIn } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const signedIn = await getSignedIn();
  if (!signedIn) redirect("/login");
  const account = await loadAccount(signedIn);
  return (
    <PublicShell>
      <section className="band band-ink">
        <div className="wrap wrap-narrow stack">
          <h1>My account</h1>
        </div>
      </section>
      <section className="band">
        <div className="wrap wrap-narrow">
          <AccountPanel
            name={signedIn.person.name}
            email={signedIn.email}
            member={account.membership.member}
            plan={account.membership.plan}
            freeLeft={account.membership.freeLeft}
            upcoming={account.nights.upcoming}
            past={account.nights.past}
            hosting={account.hosting}
            isAdmin={signedIn.isAdmin}
          />
        </div>
      </section>
    </PublicShell>
  );
}
