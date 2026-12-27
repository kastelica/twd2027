import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";
import { listTopics } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function TopicsPage() {
  const topics = await listTopics();

  return (
    <AdminShell>
      <h1>Topics</h1>
      <p>Aaron K picks the topic for each night. Questions come from the video.</p>
      <p className="muted">Topics are read-only here. Edit data/*.json to change them.</p>
      <ul className="night-list">
        {topics.map((topic) => (
          <li className="night-row" key={topic.id}>
            <Link className="night-row-link topic-admin-link" href={`/admin/topics/${topic.id}`}>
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
    </AdminShell>
  );
}
