import { PublicShell } from "@/components/PublicShell";
import { SignupForm } from "@/components/SignupForm";
import { getMembershipUrl } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function MembershipPage() {
  const membershipUrl = await getMembershipUrl();

  return (
    <PublicShell>
      <section className="band">
        <div className="wrap stack">
          <h1>Membership</h1>
          <p>
            Public nights stay open. Paid membership is optional. Tickets and
            membership will live on Eventship. This site does not take payment.
          </p>
          <p>
            Membership is for people who want to help keep the nights going and
            stay closer to the group. An optional remote seat over video is part
            of the plan, so someone who cannot be in the room can still join the
            talk.
          </p>
          {membershipUrl ? (
            <p>
              <a className="button" href={membershipUrl}>
                Open membership
              </a>
            </p>
          ) : (
            <p className="notice">The membership link is not set yet.</p>
          )}
          <h2>Interest list</h2>
          <p>
            If you want a note when membership opens, leave your name and email.
          </p>
          <SignupForm kind="membership_interest" />
        </div>
      </section>
    </PublicShell>
  );
}
