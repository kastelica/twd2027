import { notFound } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { addDeckSlide, deleteDeckSlide, moveDeckSlide, saveDeck } from "@/lib/admin-actions";
import { parseOptions } from "@/lib/format";
import { getDeck, listDeckSlides } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function DeckEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const deck = await getDeck(id);
  if (!deck) notFound();
  const slides = await listDeckSlides(id);

  return (
    <AdminShell>
      <h1>{deck.topic}</h1>
      <form className="form-grid" action={saveDeck}>
        <input type="hidden" name="id" value={deck.id} />
        <div>
          <label htmlFor="topic">Topic</label>
          <input id="topic" name="topic" defaultValue={deck.topic} required />
        </div>
        <div>
          <label htmlFor="intro_kind">Intro</label>
          <select id="intro_kind" name="intro_kind" defaultValue={deck.intro_kind}>
            <option value="prompt">Short prompt</option>
            <option value="youtube">YouTube link</option>
          </select>
        </div>
        <div>
          <label htmlFor="intro_youtube">YouTube link</label>
          <input id="intro_youtube" name="intro_youtube" defaultValue={deck.intro_youtube} />
        </div>
        <div>
          <label htmlFor="intro_prompt">Prompt</label>
          <textarea id="intro_prompt" name="intro_prompt" defaultValue={deck.intro_prompt} />
        </div>
        <div>
          <label htmlFor="host_tips">Host tips</label>
          <textarea id="host_tips" name="host_tips" defaultValue={deck.host_tips} />
        </div>
        <div>
          <button type="submit">Save deck</button>
        </div>
      </form>

      <h2>Slides</h2>
      {slides.map((slide) => (
        <div key={slide.id} style={{ marginBottom: "1rem" }}>
          <p>
            {slide.kind}
            {slide.poll_kind ? ` · ${slide.poll_kind}` : ""}
            {slide.cue_minutes ? ` · ${slide.cue_minutes} min` : ""}
          </p>
          <p>{slide.body}</p>
          {slide.kind === "poll" ? <p>{parseOptions(slide.poll_options).join(" · ")}</p> : null}
          <form action={moveDeckSlide} style={{ display: "inline" }}>
            <input type="hidden" name="id" value={slide.id} />
            <input type="hidden" name="deck_id" value={deck.id} />
            <input type="hidden" name="dir" value="up" />
            <button type="submit" className="secondary">
              Up
            </button>
          </form>{" "}
          <form action={moveDeckSlide} style={{ display: "inline" }}>
            <input type="hidden" name="id" value={slide.id} />
            <input type="hidden" name="deck_id" value={deck.id} />
            <input type="hidden" name="dir" value="down" />
            <button type="submit" className="secondary">
              Down
            </button>
          </form>{" "}
          <form action={deleteDeckSlide} style={{ display: "inline" }}>
            <input type="hidden" name="id" value={slide.id} />
            <input type="hidden" name="deck_id" value={deck.id} />
            <button type="submit" className="secondary">
              Remove
            </button>
          </form>
        </div>
      ))}

      <h2>Add a slide</h2>
      <form className="form-grid" action={addDeckSlide}>
        <input type="hidden" name="deck_id" value={deck.id} />
        <div>
          <label htmlFor="kind">Kind</label>
          <select id="kind" name="kind" defaultValue="question">
            <option value="question">Question</option>
            <option value="poll">Poll</option>
            <option value="cue">Timer or section cue</option>
          </select>
        </div>
        <div>
          <label htmlFor="body">Text</label>
          <textarea id="body" name="body" required />
        </div>
        <div>
          <label htmlFor="poll_kind">Poll type</label>
          <select id="poll_kind" name="poll_kind" defaultValue="choice">
            <option value="choice">Multiple choice</option>
            <option value="scale">1 to 5</option>
          </select>
        </div>
        <div>
          <label htmlFor="poll_options">Choices, one per line</label>
          <textarea id="poll_options" name="poll_options" />
        </div>
        <div>
          <label htmlFor="cue_minutes">Cue minutes</label>
          <input id="cue_minutes" name="cue_minutes" type="number" min="1" />
        </div>
        <div>
          <button type="submit">Add slide</button>
        </div>
      </form>
    </AdminShell>
  );
}
