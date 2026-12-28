import { HostCandidateForm } from "@/components/HostCandidateForm";
import { PublicShell } from "@/components/PublicShell";

export const metadata = {
  title: "TWD Host, San Diego",
  robots: { index: false, follow: false },
};

export default function HostJobPage() {
  return (
    <PublicShell>
      <section className="band">
        <div className="wrap stack">
          <h1>TWD Host, San Diego</h1>
          <p className="lede measure">Part-time. Paid per session.</p>
        </div>
      </section>
      <section className="band">
        <div className="wrap stack measure">
          <p>
            Thinking While Drinking has run guided group conversations in San Diego for about 10
            years: one interesting topic, a short video, then about 90 minutes of real talk around a
            table.
          </p>
          <p>
            Two sessions a week: Thursday 7 to 9 PM and Sunday 2 to 4 PM. Sessions rotate across a
            handful of quiet San Diego breweries and taprooms.
          </p>
          <p>
            We pick the topic, make the video and questions, set up the tablet slideshow, and handle
            scheduling, tickets, and promotion. You bring the room to life.
          </p>
          <h2>What you would do</h2>
          <p>Set up and greet people. Open the slideshow on the tablet, play the video, tap next.</p>
          <p>
            Keep it moving: draw out quiet people, keep one person from taking over, bring it back to
            the topic.
          </p>
          <p>Read remote guests&apos; chat questions if any. Send a short note after.</p>
          <h2>Who fits</h2>
          <p>
            Warm, curious, a good listener. Comfortable with a room of strangers and keeping it fair.
            Reliable every Thursday evening and Sunday afternoon. Lives in San Diego.
          </p>
          <h2>Pay</h2>
          <p>
            $50 per session, plus 20% of that session&apos;s ticket revenue after fees, tips from guests,
            a drink tab if the venue offers one, and a paid 3-session trial with feedback.
          </p>
        </div>
      </section>
      <section className="band band-alt">
        <div className="wrap wrap-narrow stack">
          <h2>Tell us about yourself</h2>
          <HostCandidateForm />
        </div>
      </section>
    </PublicShell>
  );
}
