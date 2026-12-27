import { notFound } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { addTopicItem, deleteTopicItem, moveTopicItem, saveTopic } from "@/lib/admin-actions";
import { parseOptions } from "@/lib/format";
import { getTopic, listTopicItems } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function TopicEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const topic = await getTopic(id);
  if (!topic) notFound();
  const items = await listTopicItems(id);

  return (
    <AdminShell>
      <h1>{topic.title}</h1>
      <form className="form-grid" action={saveTopic}>
        <input type="hidden" name="id" value={topic.id} />
        <div>
          <label htmlFor="title">Title</label>
          <input id="title" name="title" defaultValue={topic.title} required />
        </div>
        <div>
          <label htmlFor="video_url">YouTube link</label>
          <input id="video_url" name="video_url" defaultValue={topic.video_url} />
        </div>
        <label>
          <input
            type="checkbox"
            name="video_placeholder"
            defaultChecked={topic.video_placeholder}
          />{" "}
          Placeholder video
        </label>
        <label>
          <input type="checkbox" name="proposed" defaultChecked={topic.proposed} /> Proposed
        </label>
        <label>
          <input type="checkbox" name="new_proposal" defaultChecked={topic.new_proposal} /> New proposal
        </label>
        <div>
          <label htmlFor="concept">Core concept</label>
          <textarea id="concept" name="concept" defaultValue={topic.concept} />
        </div>
        <div>
          <label htmlFor="host_tips">Host tips</label>
          <textarea id="host_tips" name="host_tips" defaultValue={topic.host_tips} />
        </div>
        <div>
          <button type="submit">Save topic</button>
        </div>
      </form>

      <h2>Questions and polls</h2>
      <p>The deck follows this order after the welcome and the concept.</p>
      {items.map((item) => (
        <div key={item.id} style={{ marginBottom: "1rem" }}>
          <p>
            {item.kind}
            {item.poll_kind ? ` · ${item.poll_kind}` : ""}
          </p>
          <p>{item.body}</p>
          {item.kind === "poll" ? <p>{parseOptions(item.poll_options).join(" · ")}</p> : null}
          <form action={moveTopicItem} style={{ display: "inline" }}>
            <input type="hidden" name="id" value={item.id} />
            <input type="hidden" name="topic_id" value={topic.id} />
            <input type="hidden" name="dir" value="up" />
            <button type="submit" className="secondary">
              Up
            </button>
          </form>{" "}
          <form action={moveTopicItem} style={{ display: "inline" }}>
            <input type="hidden" name="id" value={item.id} />
            <input type="hidden" name="topic_id" value={topic.id} />
            <input type="hidden" name="dir" value="down" />
            <button type="submit" className="secondary">
              Down
            </button>
          </form>{" "}
          <form action={deleteTopicItem} style={{ display: "inline" }}>
            <input type="hidden" name="id" value={item.id} />
            <input type="hidden" name="topic_id" value={topic.id} />
            <button type="submit" className="secondary">
              Remove
            </button>
          </form>
        </div>
      ))}

      <h2>Add a question or poll</h2>
      <form className="form-grid" action={addTopicItem}>
        <input type="hidden" name="topic_id" value={topic.id} />
        <div>
          <label htmlFor="kind">Kind</label>
          <select id="kind" name="kind" defaultValue="question">
            <option value="question">Question</option>
            <option value="poll">Poll</option>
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
          <button type="submit">Add</button>
        </div>
      </form>
    </AdminShell>
  );
}
