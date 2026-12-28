import Link from "next/link";
import { HostApplicationForm } from "@/components/HostApplicationForm";
import { PublicShell } from "@/components/PublicShell";
import { getNight } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Host",
  alternates: { canonical: "/host" },
  robots: { index: false, follow: false },
};

export default async function HostPage({
  searchParams,
}: {
  searchParams: Promise<{ night?: string; topic?: string }>;
}) {
  const { night: nightId, topic } = await searchParams;
  const night = nightId ? await getNight(nightId) : null;
  const topicFrom = night?.title || topic?.trim() || "";

  return (
    <PublicShell>
      <section className="band">
        <div className="wrap stack">
          <h1>Host this topic</h1>
          <p className="lede measure">
            One host in San Diego runs both sessions each week. Sessions rotate
            across a handful of quiet San Diego breweries and taprooms: Thursday
            7 to 9 PM and Sunday 2 to 4 PM.
          </p>
          <p className="measure">
            Want Thinking While Drinking in your city?{" "}
            <a href="#apply">Apply to host.</a>
          </p>
          {topicFrom ? (
            <p className="measure">
              You came from <strong>{topicFrom}</strong>. TWD still picks every
              topic. Hosting is the room, not the subject.
            </p>
          ) : null}
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <h2>How hosting works</h2>
          <div className="stack measure">
            <p>
              TWD picks every topic and supplies the video, the questions, and
              the tablet slideshow. TWD also handles tickets, scheduling, and
              promotion.
            </p>
            <p>
              The host greets people, plays the video, guides the conversation,
              keeps it fair, and sends a short recap after.
            </p>
            <p>Bob K and Aaron K at TWD HQ are a call away if a host gets stuck.</p>
            <p>
              <Link href="/host/playbook">Read the host playbook</Link>
            </p>
          </div>
        </div>
      </section>

      <section className="band band-alt">
        <div className="wrap split">
          <h2>Pay, proposed</h2>
          <div className="stack measure">
            <p>$50 per session, plus 20% of that session&apos;s ticket revenue after fees.</p>
            <p>A drink tab from the venue, if the venue offers one.</p>
            <p>A paid trial of 3 sessions, with feedback after each.</p>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <h2>Onboarding</h2>
          <div className="how-row">
            <p>Apply, then a short call with Aaron K.</p>
            <p>Shadow a session, then paid trial sessions.</p>
            <p>Then your regular sessions.</p>
          </div>
        </div>
      </section>

      <section className="band band-alt" id="apply">
        <div className="wrap topic-layout">
          <div className="stack measure">
            <h2>Apply to host</h2>
            <p>
              Tell us who you are and when you can host. We do not send email
              from this form.
            </p>
          </div>
          <HostApplicationForm topicFrom={topicFrom} />
        </div>
      </section>
    </PublicShell>
  );
}
