import QRCode from "qrcode";
import { DeckApp } from "@/components/DeckApp";
import { isAdmin } from "@/lib/auth";
import { siteOrigin } from "@/lib/origin";
import { getNight } from "@/lib/queries";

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

  const origin = await siteOrigin();
  const guestCode =
    night.id === "dddddddd-dddd-4ddd-8ddd-ddddddddddd1" ? "putoff" : night.guest_code;
  const guestUrl = `${origin}/g/${guestCode}`;
  const qrDataUrl = await QRCode.toDataURL(guestUrl, { width: 640, margin: 1 });
  const rewatchUrl =
    night.video_url && !night.video_placeholder
      ? night.video_url
      : `${origin}/nights/${night.id}`;
  const videoQrDataUrl = await QRCode.toDataURL(rewatchUrl, { width: 640, margin: 1 });

  return (
    <DeckApp
      nightId={night.id}
      hostKey={night.host_key}
      guestCode={guestCode}
      guestUrl={guestUrl}
      qrDataUrl={qrDataUrl}
      rewatchPath={
        night.video_url && !night.video_placeholder ? night.video_url : `/nights/${night.id}`
      }
      rewatchUrl={rewatchUrl}
      videoQrDataUrl={videoQrDataUrl}
    />
  );
}
