import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";
import { saveTopic } from "@/lib/admin-actions";
import { listTopics } from "@/lib/queries";
import { adminTopicPath } from "@/lib/slugs";

export const dynamic = "force-dynamic";

export default async function TopicsPage() {
  const topics = await listTopics();

  return (
    <AdminShell>
      <h1>Topics</h1>
      <p>Aaron K picks the topic for each session. Questions come from the video.</p>
      <ul className="night-list">
        {topics.map((topic) => (
          <li className="night-row" key={topic.id}>
            <Link className="night-row-link topic-admin-link" href={adminTopicPath(topic)}>
              <span className="night-title">{topic.title}</span>
              <span className="muted">
                {topic.proposed ? "proposed" : "not proposed"}
                {topic.new_proposal ? " · new proposal" : ""}
                {topic.youtube_url ? "" : " · video not set"}
              </span>
            </Link>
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
          <label htmlFor="youtube_url">YouTube URL</label>
          <input id="youtube_url" name="youtube_url" />
        </div>
        <div>
          <label htmlFor="video_title">Video title</label>
          <input id="video_title" name="video_title" />
        </div>
        <div>
          <label htmlFor="channel_name">Channel name</label>
          <input id="channel_name" name="channel_name" />
        </div>
        <div>
          <label htmlFor="duration">Duration</label>
          <input id="duration" name="duration" placeholder="8:12" />
        </div>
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
