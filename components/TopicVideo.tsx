import { youtubeId } from "@/lib/youtube";

export function TopicVideo({
  url,
  placeholder,
  title,
}: {
  url: string | null;
  placeholder: boolean | null;
  title: string;
}) {
  const id = placeholder ? null : youtubeId(url ?? "");
  if (!id) {
    return (
      <div className="video-placeholder">
        <p>Placeholder video. The real YouTube link is not set yet.</p>
        {url ? <p className="muted">{url}</p> : null}
      </div>
    );
  }

  return (
    <div className="video-frame public-video">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}`}
        title={title}
        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}
