import { GuestApp } from "@/components/GuestApp";
import { getNightByCode } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function GuestPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const night = await getNightByCode(code);
  if (!night) {
    return (
      <div className="guest">
        <h1>Night not found</h1>
        <p>Check the QR code and try again.</p>
      </div>
    );
  }
  return <GuestApp nightId={night.id} guestCode={night.guest_code} />;
}
