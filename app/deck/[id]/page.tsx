import QRCode from "qrcode";
import { notFound } from "next/navigation";
import { DeckApp } from "@/components/DeckApp";
import { DeckPreview } from "@/components/DeckPreview";
import { isAdmin } from "@/lib/auth";
import { isPublicNight } from "@/lib/cities";
import { siteOrigin } from "@/lib/origin";
import { getHostByPersonId } from "@/lib/host-public";
import { buildLiveSlides, getNight } from "@/lib/queries";
import { nightPath } from "@/lib/slugs";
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
  if (!night) notFound();
  const admin = await isAdmin();
  const canRun = admin || k === night.host_key;
  if (!canRun && !isPublicNight(night)) notFound();

  const surveyPath = nightPath(night, "/survey");
  const surveyUrl = `${await siteOrigin()}${surveyPath}`;
  const stillId = night.youtube_url ? youtubeId(night.youtube_url) : null;
  const host = await getHostByPersonId(night.host_person_id);
  const hasTipLink = Boolean(host && (host.venmo || host.cash_app || host.paypal));
  const tipUrl = hasTipLink && host
    ? `${await siteOrigin()}/hosts/${host.slug}/tip?night=${encodeURIComponent(night.id)}&title=${encodeURIComponent(night.title)}`
    : "";
  const surveyQrDataUrl = await QRCode.toDataURL(surveyUrl, {
    width: 640,
    margin: 1,
    color: { dark: "#241014", light: "#f7f1e6" },
  });
  const tipQrDataUrl = tipUrl
    ? await QRCode.toDataURL(tipUrl, {
        width: 640,
        margin: 1,
        color: { dark: "#241014", light: "#f7f1e6" },
      })
    : "";
  const sessionHref = nightPath(night);
  const stillUrl = stillId ? `https://i.ytimg.com/vi/${stillId}/hqdefault.jpg` : "";

  if (!canRun) {
    return (
      <DeckPreview
        sessionHref={sessionHref}
        slides={await buildLiveSlides(night)}
        stillUrl={stillUrl}
        hostName={host?.display_name ?? ""}
        surveyQrDataUrl={surveyQrDataUrl}
        tipQrDataUrl={tipQrDataUrl}
      />
    );
  }

  return (
    <DeckApp
      nightId={night.id}
      hostKey={admin ? "" : night.host_key}
      topic={night.topic_title || night.title}
      surveyUrl={surveyUrl}
      stillUrl={stillUrl}
      surveyQrDataUrl={surveyQrDataUrl}
      hostName={host?.display_name ?? ""}
      tipQrDataUrl={tipQrDataUrl}
      sessionHref={sessionHref}
    />
  );
}
