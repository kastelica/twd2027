import type { MetadataRoute } from "next";
import { listNights } from "@/lib/queries";
import { absoluteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const nights = await listNights({});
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
      .filter((night) => !night.is_trial)
      .map((night) => ({
        url: absoluteUrl(`/nights/${night.id}`),
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })),
  ];
}
