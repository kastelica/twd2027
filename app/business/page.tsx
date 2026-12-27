import { BusinessForm } from "@/components/BusinessForm";
import { PublicShell } from "@/components/PublicShell";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata = {
  title: "TWD for teams",
  alternates: { canonical: "/business" },
};

export default function BusinessPage() {
  return (
    <PublicShell>
      <section className="band band-ink">
        <div className="wrap stack">
          <h1>TWD for teams</h1>
          <p className="lede measure">
            Team nights still live on the current site. This app does not
            rebuild that page yet.
          </p>
        </div>
      </section>
      <section className="band">
        <div className="wrap split">
          <h2>Current page</h2>
          <div className="stack measure">
            <p>
              Open the team page on the current site for company nights and
              existing team links.
            </p>
            <p>
              <a href="https://thinkingwhiledrinking.org/business">
                thinkingwhiledrinking.org/business
              </a>
            </p>
          </div>
        </div>
      </section>
      <section className="band band-alt">
        <div className="wrap split">
          <h2>Ask about a team night</h2>
          <BusinessForm />
        </div>
      </section>
      <section className="band">
        <div className="wrap split">
          <h2>Ask HQ</h2>
          <div className="stack measure">
            <p>
              Write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> if
              you want a team night and cannot use the old page.
            </p>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
