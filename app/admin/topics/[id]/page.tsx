import { notFound } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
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
      <p className="muted">Topics are read-only here. Edit data/*.json to change them.</p>
      <div className="form-grid">
        <div>
          <label htmlFor="title">Title</label>
          <input id="title" name="title" defaultValue={topic.title} readOnly />
        </div>
        <div>
          <label htmlFor="youtube_url">YouTube URL</label>
          <input id="youtube_url" name="youtube_url" defaultValue={topic.youtube_url} readOnly />
        </div>
        <div>
          <label htmlFor="video_title">Video title</label>
          <input id="video_title" name="video_title" defaultValue={topic.video_title} readOnly />
        </div>
        <div>
          <label htmlFor="channel_name">Channel name</label>
          <input id="channel_name" name="channel_name" defaultValue={topic.channel_name} readOnly />
        </div>
        <div>
          <label htmlFor="duration">Duration</label>
          <input id="duration" name="duration" defaultValue={topic.duration} placeholder="8:12" readOnly />
        </div>
        <label>
          <input type="checkbox" name="proposed" defaultChecked={topic.proposed} disabled /> Proposed
        </label>
        <label>
          <input type="checkbox" name="new_proposal" defaultChecked={topic.new_proposal} disabled /> New proposal
        </label>
        <div>
          <label htmlFor="concept">Core concept</label>
          <textarea id="concept" name="concept" defaultValue={topic.concept} readOnly />
        </div>
        <div>
          <label htmlFor="host_tips">Host tips</label>
          <textarea id="host_tips" name="host_tips" defaultValue={topic.host_tips} readOnly />
        </div>
      </div>

      <h2>Questions</h2>
      <p>The deck plays this video first, then the concept, then these questions.</p>
      {items
        .filter((item) => item.kind === "question")
        .map((item) => (
        <div className="topic-item" key={item.id}>
          <p>{item.body}</p>
        </div>
      ))}
    </AdminShell>
  );
}
