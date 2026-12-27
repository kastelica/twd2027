import { PublicShell } from "@/components/PublicShell";
import { SignupForm } from "@/components/SignupForm";

export default function HostPage() {
  return (
    <PublicShell>
      <section className="band">
        <div className="wrap stack">
          <h1>Become a host</h1>
          <p>
            The plan is to pay a few part-time city hosts so San Diego can have
            several regular nights a week, then take the same shape to other US
            cities.
          </p>
          <p>
            A host owns a regular night. They pick or receive the topic, set up
            the room, open the deck, and keep the conversation moving for about
            90 minutes. Aaron K and Bob K still build the decks and hold HQ.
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
