import { PublicShell } from "@/components/PublicShell";
import { SignupForm } from "@/components/SignupForm";
import { getMembershipUrl } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Membership",
  description:
    "TWD membership is $10 a month or $100 a year, with 2 free sessions a month.",
  alternates: { canonical: "/membership" },
};

export default async function MembershipPage() {
  const membershipUrl = await getMembershipUrl();

  return (
    <PublicShell>
      <section className="band">
        <div className="wrap stack">
          <h1>Membership</h1>
          <p className="lede measure">
            $10 a month or $100 a year. Two free sessions a month. Public sessions
            stay open to everyone.
          </p>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <h2>What you get</h2>
          <div className="stack measure">
            <p>$10 a month or $100 a year.</p>
            <p>Two free sessions a month. Extra sessions are the regular $10.</p>
            <p>Early access to topics, so you can see what is coming before the public session page.</p>
            <p>
              An optional remote seat over video is part of the plan, for people
              who cannot be in the room.
            </p>
          </div>
        </div>
      </section>

      <section className="band band-alt">
        <div className="wrap split">
          <h2>How it works on Eventship</h2>
          <div className="stack measure">
            <p>
              Paid membership and session tickets will live on Eventship. This
              site does not take payment.
            </p>
            <p>
              When the membership page is ready, you will join there. After
              that, HQ can mark you as a member so the free session is on record.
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
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap stack">
          <h2>Membership and paying at the door</h2>
          <div className="compare-row">
            <div className="detail-block">
              <h3>At the door</h3>
              <p>$10 for that session.</p>
              <p>No monthly fee.</p>
              <p>You see topics when the session is posted.</p>
            </div>
            <div className="detail-block">
              <h3>Membership</h3>
              <p>$10 a month or $100 a year.</p>
              <p>Two free sessions each month.</p>
              <p>Extra sessions are $10.</p>
              <p>Early access to topics.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="band band-alt">
        <div className="wrap split">
          <h2>Interest list</h2>
          <div className="stack">
            <p>If you want a note when membership opens, leave your name and email.</p>
            <SignupForm kind="membership_interest" />
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap stack">
          <h2>Questions people ask</h2>
          <dl className="faq-list">
            <div>
              <dt>Do I have to be a member to come?</dt>
              <dd>No. Public sessions stay open. Pay $10 at the door.</dd>
            </div>
            <div>
              <dt>Does membership cover every session?</dt>
              <dd>No. It covers 2 free sessions a month. Extra sessions are $10.</dd>
            </div>
            <div>
              <dt>Where do I pay?</dt>
              <dd>On Eventship, once the membership link is set. This site does not take payment.</dd>
            </div>
            <div>
              <dt>Can I cancel?</dt>
              <dd>Yes. Membership is month to month once it opens on Eventship.</dd>
            </div>
            <div>
              <dt>What if I cannot come in person?</dt>
              <dd>A remote seat over video is part of the plan.</dd>
            </div>
          </dl>
        </div>
      </section>
    </PublicShell>
  );
}
