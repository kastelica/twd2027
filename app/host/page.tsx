import { PublicShell } from "@/components/PublicShell";
import { SignupForm } from "@/components/SignupForm";

export default function HostPage() {
  return (
    <PublicShell>
      <section className="band">
        <div className="wrap stack">
          <h1>Become a host</h1>
          <p>
            Each city has one host running two nights a week: Thursday evening
            and Sunday afternoon. TWD grows by adding hosts at other venues.
          </p>
          <p>
            A host sets up the room, opens the deck, and keeps the conversation
            moving. Aaron K picks the topic. The questions come from that
            night&apos;s video. Aaron K and Bob K hold HQ.
          </p>
          <p>
            If that sounds like work you want, leave your name, email, city, and
            a few words.
          </p>
          <SignupForm kind="host_interest" extra />
        </div>
      </section>
    </PublicShell>
  );
}
