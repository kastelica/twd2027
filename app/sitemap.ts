import type { MetadataRoute } from "next";
import { isPublicNight } from "@/lib/cities";
import { listNights } from "@/lib/queries";
import { absoluteUrl } from "@/lib/site";
import { nightPath } from "@/lib/slugs";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let nights: Awaited<ReturnType<typeof listNights>> = [];
  try {
    nights = await listNights({});
  } catch {
    nights = [];
  }
  const pages = [
    "/",
    "/nights",
    "/how",
    "/host",
    "/host/playbook",
    "/membership",
    "/about",
    "/contact",
    "/business",
  ];

  return [
    ...pages.map((path) => ({
      url: absoluteUrl(path),
      changeFrequency: "weekly" as const,
      priority: path === "/" ? 1 : 0.7,
    })),
    ...nights
      .filter((night) => isPublicNight(night))
      .map((night) => ({
        url: absoluteUrl(nightPath(night)),
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })),
  ];
}
