import { PublicShell } from "@/components/PublicShell";
import { LoginForm } from "@/components/LoginForm";
import { getSignedIn } from "@/lib/session";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const signedIn = await getSignedIn();
  if (signedIn) redirect("/account");
  return (
    <PublicShell>
      <section className="band band-ink">
        <div className="wrap wrap-narrow stack">
          <h1>Log in</h1>
          <p className="lede">Enter your email. We will send a sign-in link and a code.</p>
        </div>
      </section>
      <section className="band">
        <div className="wrap wrap-narrow">
          <LoginForm />
        </div>
      </section>
    </PublicShell>
  );
}
