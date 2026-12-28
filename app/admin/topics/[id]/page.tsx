import { notFound } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { addTopicItem, deleteTopic, deleteTopicItem, moveTopicItem, saveTopic } from "@/lib/admin-actions";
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
  const items = await listTopicItems(topic.id);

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
          <label htmlFor="youtube_url">YouTube URL</label>
          <input id="youtube_url" name="youtube_url" defaultValue={topic.youtube_url} />
        </div>
        <div>
          <label htmlFor="video_title">Video title</label>
          <input id="video_title" name="video_title" defaultValue={topic.video_title} />
        </div>
        <div>
          <label htmlFor="channel_name">Channel name</label>
          <input id="channel_name" name="channel_name" defaultValue={topic.channel_name} />
        </div>
        <div>
          <label htmlFor="duration">Duration</label>
          <input id="duration" name="duration" defaultValue={topic.duration} placeholder="8:12" />
        </div>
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
      <form action={deleteTopic}>
        <input type="hidden" name="id" value={topic.id} />
        <button type="submit" className="secondary">Delete topic</button>
      </form>

      <h2>Questions</h2>
      <p>The deck plays this video first, then the concept, then these questions.</p>
      {items
        .filter((item) => item.kind === "question")
        .map((item) => (
        <div className="topic-item" key={item.id}>
          <p>{item.body}</p>
          <form action={moveTopicItem} style={{ display: "inline" }}>
            <input type="hidden" name="id" value={item.id} />
            <input type="hidden" name="topic_id" value={topic.id} />
            <input type="hidden" name="dir" value="up" />
            <button type="submit" className="secondary">Up</button>
          </form>{" "}
          <form action={moveTopicItem} style={{ display: "inline" }}>
            <input type="hidden" name="id" value={item.id} />
            <input type="hidden" name="topic_id" value={topic.id} />
            <input type="hidden" name="dir" value="down" />
            <button type="submit" className="secondary">Down</button>
          </form>{" "}
          <form action={deleteTopicItem} style={{ display: "inline" }}>
            <input type="hidden" name="id" value={item.id} />
            <input type="hidden" name="topic_id" value={topic.id} />
            <button type="submit" className="secondary">Remove</button>
          </form>
        </div>
      ))}

      <h2>Add a question</h2>
      <form className="form-grid" action={addTopicItem}>
        <input type="hidden" name="topic_id" value={topic.id} />
        <div>
          <label htmlFor="body">Text</label>
          <textarea id="body" name="body" required />
        </div>
        <div>
          <button type="submit">Add</button>
        </div>
      </form>
    </AdminShell>
  );
}
