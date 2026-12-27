import { PublicShell } from "@/components/PublicShell";

export default function AboutPage() {
  return (
    <PublicShell>
      <section className="band">
        <div className="wrap stack">
          <h1>About</h1>
          <p>
            Thinking While Drinking has been running guided conversation nights
            in San Diego for about ten years.
          </p>
          <h2>Aaron K</h2>
          <p>Founder.</p>
          <h2>Bob K</h2>
          <p>Co-host and HQ.</p>
          <p>
            The next step is paid city hosts. Each host runs Thursday evening
            and Sunday afternoon. San Diego is first. Phoenix starts in March.
          </p>
        </div>
      </section>
    </PublicShell>
  );
}
