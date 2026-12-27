import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";
import { saveTopic } from "@/lib/admin-actions";
import { listTopics } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function TopicsPage() {
  const topics = await listTopics();

  return (
    <AdminShell>
      <h1>Topics</h1>
      <p>Aaron K picks the topic for each night. Questions come from the video.</p>
      <ul className="night-list">
        {topics.map((topic) => (
          <li key={topic.id}>
            <Link href={`/admin/topics/${topic.id}`}>{topic.title}</Link>
            {topic.proposed ? " · proposed" : ""}
            {topic.new_proposal ? " · new proposal" : ""}
            {topic.video_placeholder ? " · placeholder video" : ""}
          </li>
        ))}
      </ul>
      <h2>New topic</h2>
      <form className="form-grid" action={saveTopic}>
        <div>
          <label htmlFor="title">Title</label>
          <input id="title" name="title" required />
        </div>
        <div>
          <label htmlFor="video_url">YouTube link</label>
          <input id="video_url" name="video_url" />
        </div>
        <label>
          <input type="checkbox" name="video_placeholder" /> Placeholder video
        </label>
        <label>
          <input type="checkbox" name="proposed" defaultChecked /> Proposed
        </label>
        <label>
          <input type="checkbox" name="new_proposal" /> New proposal
        </label>
        <div>
          <label htmlFor="concept">Core concept</label>
          <textarea id="concept" name="concept" />
        </div>
        <div>
          <label htmlFor="host_tips">Host tips</label>
          <textarea id="host_tips" name="host_tips" />
        </div>
        <div>
          <button type="submit">Create topic</button>
        </div>
      </form>
    </AdminShell>
  );
}
