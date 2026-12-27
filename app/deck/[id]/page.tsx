import QRCode from "qrcode";
import { DeckApp } from "@/components/DeckApp";
import { isAdmin } from "@/lib/auth";
import { getNight } from "@/lib/queries";
import { youtubeId } from "@/lib/youtube";

export const dynamic = "force-dynamic";

export default async function DeckPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ k?: string }>;
}) {
  const { id } = await params;
  const { k } = await searchParams;
  const night = await getNight(id);
  const admin = await isAdmin();
  if (!night || (!admin && k !== night.host_key)) {
    return (
      <div className="guest">
        <h1>Host deck</h1>
        <p>Open the host link from admin. This screen is for the tablet or TV.</p>
      </div>
    );
  }

  const surveyPath = `/nights/${night.id}/survey`;
  const stillId = night.youtube_url ? youtubeId(night.youtube_url) : null;

  return (
    <DeckApp
      nightId={night.id}
      hostKey={admin ? "" : night.host_key}
      topic={night.topic_title || night.title}
      surveyPath={surveyPath}
      stillUrl={stillId ? `https://i.ytimg.com/vi/${stillId}/hqdefault.jpg` : ""}
      surveyQrDataUrl={await QRCode.toDataURL(surveyPath, {
        width: 640,
        margin: 1,
        color: { dark: "#241014", light: "#f7f1e6" },
      })}
    />
  );
}
