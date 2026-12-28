import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isAdmin } from "@/lib/auth";
import { requireSupabase } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  const form = await request.formData();
  const personId = String(form.get("personId") ?? "");
  const file = form.get("photo");
  if (!personId || !(file instanceof File)) {
    return NextResponse.json({ error: "Choose a photo." }, { status: 400 });
  }
  const url = process.env.SUPABASE_URL?.trim() ?? "";
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  const storage = createClient(url, key, { auth: { persistSession: false } });
  const path = `${personId}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "")}`;
  const uploaded = await storage.storage.from("twd-hosts").upload(path, file, {
    contentType: file.type || "image/jpeg",
    upsert: true,
  });
  if (uploaded.error) return NextResponse.json({ error: uploaded.error.message }, { status: 500 });
  const publicUrl = storage.storage.from("twd-hosts").getPublicUrl(path).data.publicUrl;
  const saved = await requireSupabase()
    .from("hosts")
    .update({ photo_url: publicUrl, updated_at: new Date().toISOString() })
    .eq("person_id", personId);
  if (saved.error) return NextResponse.json({ error: saved.error.message }, { status: 500 });
  return NextResponse.json({ ok: true, url: publicUrl });
}
