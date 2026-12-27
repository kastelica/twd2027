import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import { PublicShell } from "@/components/PublicShell";
import { CONTACT_EMAIL, FACEBOOK_URL, INSTAGRAM_URL } from "@/lib/site";

export const metadata = {
  title: "Contact",
  description: "Write to Thinking While Drinking.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <PublicShell>
      <section className="band band-ink">
        <div className="wrap stack">
          <h1>Contact</h1>
          <p className="lede">Write to TWD HQ. We read every note.</p>
        </div>
      </section>
      <section className="band">
        <div className="wrap split">
          <h2>Email</h2>
          <div className="stack measure">
            <p>
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </p>
            <p>
              Use this address for nights, hosting, membership, and team
              questions. This site does not send email from its forms.
            </p>
          </div>
        </div>
      </section>
      <section className="band band-alt">
        <div className="wrap split">
          <h2>What to write about</h2>
          <div className="stack measure">
            <p>A night you plan to attend, or a venue that might host one.</p>
            <p>
              Hosting: you can also use the <Link href="/host">host form</Link>.
            </p>
            <p>
              Membership: leave a note on the{" "}
              <Link href="/membership">interest list</Link> if you want word
              when it opens.
            </p>
          </div>
        </div>
      </section>
      <section className="band">
        <div className="wrap split">
          <h2>Write a note</h2>
          <ContactForm />
        </div>
      </section>
      <section className="band band-alt">
        <div className="wrap split">
          <h2>Social</h2>
          <div className="stack">
            <p>
              <a href={INSTAGRAM_URL}>Instagram</a>
            </p>
            <p>
              <a href={FACEBOOK_URL}>Facebook</a>
            </p>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
