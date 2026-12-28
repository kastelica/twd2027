import QRCode from "qrcode";
import { DeckApp } from "@/components/DeckApp";
import { PublicShell } from "@/components/PublicShell";
import { isAdmin } from "@/lib/auth";
import { siteOrigin } from "@/lib/origin";
import { getHostByPersonId } from "@/lib/host-public";
import { getNight } from "@/lib/queries";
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
  const admin = await isAdmin();
  if (!night || (!admin && k !== night.host_key)) {
    return (
      <PublicShell>
        <section className="band band-ink">
          <div className="wrap stack">
            <h1>Host deck</h1>
            <p className="lede">Open the host link from admin. This screen is for the tablet or TV.</p>
          </div>
        </section>
      </PublicShell>
    );
  }

  const surveyPath = nightPath(night, "/survey");
  const surveyUrl = `${await siteOrigin()}${surveyPath}`;
  const stillId = night.youtube_url ? youtubeId(night.youtube_url) : null;
  const host = await getHostByPersonId(night.host_person_id);
  const hasTipLink = Boolean(host && (host.venmo || host.cash_app || host.paypal));
  const tipUrl = hasTipLink && host
    ? `${await siteOrigin()}/hosts/${host.slug}/tip?night=${encodeURIComponent(night.id)}&title=${encodeURIComponent(night.title)}`
    : "";

  return (
    <DeckApp
      nightId={night.id}
      hostKey={admin ? "" : night.host_key}
      topic={night.topic_title || night.title}
      surveyUrl={surveyUrl}
      stillUrl={stillId ? `https://i.ytimg.com/vi/${stillId}/hqdefault.jpg` : ""}
      surveyQrDataUrl={await QRCode.toDataURL(surveyUrl, {
        width: 640,
        margin: 1,
        color: { dark: "#241014", light: "#f7f1e6" },
      })}
      hostName={host?.display_name ?? ""}
      tipQrDataUrl={
        tipUrl
          ? await QRCode.toDataURL(tipUrl, {
              width: 640,
              margin: 1,
              color: { dark: "#241014", light: "#f7f1e6" },
            })
          : ""
      }
    />
  );
}
