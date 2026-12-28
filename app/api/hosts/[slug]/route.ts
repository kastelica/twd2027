import { NextResponse } from "next/server";
import { getHostBySlug, hostUpcomingNights } from "@/lib/host-public";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const host = await getHostBySlug(slug);
  if (!host) return NextResponse.json({ error: "Host not found." }, { status: 404 });
  const upcoming = await hostUpcomingNights(host.person_id);
  return NextResponse.json({
    slug: host.slug,
    display_name: host.display_name,
    photo_url: host.photo_url,
    bio: host.bio,
    why_host: host.why_host,
    neighborhood: host.neighborhood,
    rating_avg: host.rating_avg,
    rating_count: host.rating_count,
    nights_hosted: host.nights_hosted,
    person_id: host.person_id,
    venmo: host.venmo,
    cash_app: host.cash_app,
    paypal: host.paypal,
    upcoming: upcoming.slice(0, 2).map((night) => ({
      title: String(night.title),
      slug: String(night.slug || night.id),
    })),
  });
}
