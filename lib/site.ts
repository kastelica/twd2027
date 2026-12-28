export const DEFAULT_SITE_URL = "https://thinkingwhiledrinking.org";
export const CONTACT_EMAIL = "howdy@thinkingwhiledrinking.org";
export const MAIL_FROM_EMAIL = "info@thinkingwhiledrinking.org";
export const INSTAGRAM_URL = "https://instagram.com/thinkingwhiledrinkingsd";
export const FACEBOOK_URL = "https://facebook.com/thinkingwhiledrinkingsd";

export function siteUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  return (fromEnv || DEFAULT_SITE_URL).replace(/\/$/, "");
}

export function absoluteUrl(path = "/"): string {
  const base = siteUrl();
  if (!path || path === "/") return base;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}
