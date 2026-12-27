import { siteUrl } from "./site";

export async function siteOrigin(): Promise<string> {
  return siteUrl();
}
