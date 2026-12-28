import Link from "next/link";
import { PublicShell } from "@/components/PublicShell";

export const metadata = {
  title: "How a session works",
  description:
    "How a Thinking While Drinking session runs: the video, the questions, the cost, and who comes.",
  alternates: { canonical: "/how" },
};

export default function HowPage() {
  return (
    <PublicShell>
      <section className="band">
        <div className="wrap stack">
          <h1>How a session works</h1>
          <p className="lede measure">
            One topic, a short video, and a table of people talking it through.
            Thursday sessions run 7 to 9 PM. Sunday afternoons run 2 to 4 PM.
          </p>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <h2>How a session runs</h2>
          <div className="stack measure">
            <p>
              People sit down at a quiet brewery or bar. The host starts the
              short video for that session. Then the host puts up the video&apos;s
              core idea, then the questions that come from it.
            </p>
            <p>
              The room talks for about two hours. There is no lecture and no
              required reading. A host keeps the conversation fair and on the
              question.
            </p>
          </div>
        </div>
      </section>

      <section className="band band-alt">
        <div className="wrap stack">
          <h2>Before, during, and after</h2>
          <div className="how-row">
            <div className="stack">
              <h3>Before</h3>
              <p>
                Open the session page. Watch the video if you want. No other prep
                is needed.
              </p>
            </div>
            <div className="stack">
              <h3>During</h3>
              <p>
                Arrive on time. Watch the video with the table. Say something if
                you want to. Listen either way.
              </p>
            </div>
            <div className="stack">
              <h3>After</h3>
              <p>
                A short survey is ready if you want to say how the session went.
                You do not need an account.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <h2>What the video is for</h2>
          <div className="stack measure">
            <p>
              The video gives the table a shared starting point. It is usually a
              few minutes long. It is not a class, and nobody is tested on it.
            </p>
            <p>
              If a session has no video yet, the session page says so. The questions
              still work.
            </p>
          </div>
        </div>
      </section>

      <section className="band band-alt">
        <div className="wrap split">
          <h2>The questions</h2>
          <div className="stack measure">
            <p>
              Each topic has five questions. The session page shows the first
              three. The host uses the rest at the table.
            </p>
            <p>
              The questions are there to start talk, not to find a right answer.
              People can pass.
            </p>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <h2>What it costs</h2>
          <div className="stack measure">
            <p>$10 at the door. Members get 2 free sessions a month. Extra sessions are $10.</p>
            <p>Drinks are optional and paid to the venue, not to TWD.</p>
            <p>
              <Link href="/membership">Membership</Link>
            </p>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <h2>Who comes</h2>
          <div className="stack measure">
            <p>
              Anyone curious. People come alone or with a friend. No special
              background is needed.
            </p>
            <p>
              Come as you are. The table is for conversation, not networking
              pitches.
            </p>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap stack">
          <h2>Questions people ask</h2>
          <dl className="faq-list">
            <div>
              <dt>Do I need to watch the video first?</dt>
              <dd>No. It helps, and the session still plays it at the table.</dd>
            </div>
            <div>
              <dt>Do I have to speak?</dt>
              <dd>No. Listening is fine. The host may invite you in, and you can pass.</dd>
            </div>
            <div>
              <dt>Can I come alone?</dt>
              <dd>Yes. Most people do.</dd>
            </div>
            <div>
              <dt>Is there a drink minimum?</dt>
              <dd>No. A drink is optional.</dd>
            </div>
            <div>
              <dt>Where do I see the next session?</dt>
              <dd>
                On the <Link href="/sessions">sessions page</Link>.
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </PublicShell>
  );
}
