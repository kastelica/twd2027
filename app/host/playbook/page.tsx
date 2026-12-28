import Link from "next/link";
import { PublicShell } from "@/components/PublicShell";

export const metadata = {
  title: "Host playbook",
  alternates: { canonical: "/host/playbook" },
  robots: { index: false, follow: false },
};

export default function HostPlaybookPage() {
  return (
    <PublicShell>
      <section className="band band-ink">
        <div className="wrap stack">
          <h1>Host playbook</h1>
          <p className="lede measure">
            A short run of the night, from two days out through the recap the
            next day. Bob K and Aaron K at TWD HQ are a call away if you get
            stuck.
          </p>
          <p>
            <Link href="/host">Back to hosting</Link>
          </p>
        </div>
      </section>

      <section className="band band-alt">
        <div className="wrap split">
          <h2>Before the night</h2>
          <div className="stack measure">
            <p>Two days out, confirm the room with the venue.</p>
            <p>Watch the video and read the concept and questions.</p>
            <p>Charge the tablet.</p>
            <p>Check wifi.</p>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <h2>Day of</h2>
          <div className="stack measure">
            <p>Arrive 30 minutes early.</p>
            <p>Set up the table and the tablet stand.</p>
            <p>Open the night&apos;s deck link.</p>
            <p>Put out the sign if a call is running.</p>
          </div>
        </div>
      </section>

      <section className="band band-alt">
        <div className="wrap split">
          <h2>Running it</h2>
          <div className="stack measure">
            <p>Welcome people and do quick intros: name plus one line.</p>
            <p>Play the video, then give the concept.</p>
            <p>Take questions one at a time.</p>
            <p>Draw out quiet people. Gently redirect anyone who is taking over.</p>
            <p>Keep the topic from drifting. Use the timer cues.</p>
            <p>Take a break around the midpoint.</p>
            <p>Call TWD HQ if you get stuck.</p>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <h2>Closing</h2>
          <div className="stack measure">
            <p>A wrap-up round with one takeaway each.</p>
            <p>Show the survey QR.</p>
            <p>Announce the next topic.</p>
          </div>
        </div>
      </section>

      <section className="band band-alt">
        <div className="wrap split">
          <h2>After</h2>
          <div className="stack measure">
            <p>Count headcount.</p>
            <p>
              Send a recap the next day: headcount, how it went, anything to
              fix. Use the recap form on that night, at the address admin gives
              you.
            </p>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <h2>Tricky moments</h2>
          <div className="stack measure">
            <p>
              A quiet room: wait. Ask the question again in plainer words, then
              offer your own short answer so someone else can disagree.
            </p>
            <p>
              Someone dominating: thank them, then ask who has not spoken yet.
            </p>
            <p>
              A sensitive topic: keep it on the question, and let anyone pass.
            </p>
            <p>
              Tech failing: the questions also work on paper. Read them aloud
              and keep going.
            </p>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
