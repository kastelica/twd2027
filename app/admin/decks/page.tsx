import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";
import { saveDeck } from "@/lib/admin-actions";
import { listDecks } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function DecksPage() {
  const decks = await listDecks();

  return (
    <AdminShell>
      <h1>Decks</h1>
      <ul className="night-list">
        {decks.map((deck) => (
          <li key={deck.id}>
            <Link href={`/admin/decks/${deck.id}`}>{deck.topic}</Link>
          </li>
        ))}
      </ul>
      <h2>New deck</h2>
      <form className="form-grid" action={saveDeck}>
        <div>
          <label htmlFor="topic">Topic</label>
          <input id="topic" name="topic" required />
        </div>
        <div>
          <label htmlFor="intro_kind">Intro</label>
          <select id="intro_kind" name="intro_kind" defaultValue="prompt">
            <option value="prompt">Short prompt</option>
            <option value="youtube">YouTube link</option>
          </select>
        </div>
        <div>
          <label htmlFor="intro_youtube">YouTube link</label>
          <input id="intro_youtube" name="intro_youtube" />
        </div>
        <div>
          <label htmlFor="intro_prompt">Prompt</label>
          <textarea id="intro_prompt" name="intro_prompt" />
        </div>
        <div>
          <label htmlFor="host_tips">Host tips</label>
          <textarea id="host_tips" name="host_tips" />
        </div>
        <div>
          <button type="submit">Create deck</button>
        </div>
      </form>
    </AdminShell>
  );
}
