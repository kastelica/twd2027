import { createClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { isUuid } from "@/lib/slugs";

export const config = {
  matcher: [
    "/sessions/:id",
    "/sessions/:id/survey",
    "/sessions/:id/recap",
    "/nights/:id",
    "/nights/:id/survey",
    "/nights/:id/recap",
    "/deck/:id",
    "/notes/:id",
    "/admin/sessions/:id",
    "/admin/nights/:id",
    "/admin/topics/:id",
  ],
};

function client() {
  const url = process.env.SUPABASE_URL?.trim() ?? "";
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  if (!url || !key) return null;
  return createClient(url, key, {
    db: { schema: "twd" },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

async function slugFor(table: "nights" | "topics", id: string): Promise<string | null> {
  const supabase = client();
  if (!supabase) return null;
  const { data, error } = await supabase.from(table).select("slug").eq("id", id).maybeSingle();
  if (error || !data?.slug) return null;
  return String(data.slug);
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const nightMatch = pathname.match(/^\/(sessions|nights|deck|notes|admin\/sessions|admin\/nights)\/([^/]+)(\/survey|\/recap)?$/);
  const topicMatch = pathname.match(/^\/admin\/topics\/([^/]+)$/);

  if (nightMatch) {
    const id = nightMatch[2];
    if (!isUuid(id)) return NextResponse.next();
    const slug = await slugFor("nights", id);
    if (!slug || slug === id) return NextResponse.next();
    const url = request.nextUrl.clone();
    url.pathname = pathname
      .replace(/^\/nights(?=\/)/, "/sessions")
      .replace(/^\/admin\/nights(?=\/)/, "/admin/sessions")
      .replace(`/${id}`, `/${slug}`);
    return NextResponse.redirect(url, 301);
  }

  if (topicMatch) {
    const id = topicMatch[1];
    if (!isUuid(id)) return NextResponse.next();
    const slug = await slugFor("topics", id);
    if (!slug || slug === id) return NextResponse.next();
    const url = request.nextUrl.clone();
    url.pathname = `/admin/topics/${slug}`;
    return NextResponse.redirect(url, 301);
  }

  return NextResponse.next();
}
