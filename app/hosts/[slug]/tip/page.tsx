import { notFound } from "next/navigation";
import { PublicShell } from "@/components/PublicShell";
import { TipSheet } from "@/components/TipSheet";
import { getHostBySlug } from "@/lib/host-public";

export const dynamic = "force-dynamic";

export default async function HostTipPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ night?: string; title?: string }>;
}) {
  const { slug } = await params;
  const { night, title } = await searchParams;
  const host = await getHostBySlug(slug);
  if (!host) notFound();
  return (
    <PublicShell>
      <section className="band">
        <div className="wrap wrap-narrow stack">
          <h1>Tip {host.display_name}</h1>
          <TipSheet
            hostId={host.person_id}
            nightId={night}
            nightTitle={title}
            venmo={host.venmo}
            cashApp={host.cash_app}
            paypal={host.paypal}
          />
        </div>
      </section>
    </PublicShell>
  );
}
