import { NextResponse } from "next/server";
import { requireSupabase } from "@/lib/db";
import { newId } from "@/lib/ids";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json()) as { hostId?: string; nightId?: string; method?: string; amount?: number };
  const method = String(body.method ?? "");
  const amount = Number(body.amount);
  if (!body.hostId || !["venmo", "cash_app", "paypal"].includes(method) || ![3, 5, 10].includes(amount)) {
    return NextResponse.json({ error: "Tip link is incomplete." }, { status: 400 });
  }
  const { error } = await requireSupabase().from("tip_clicks").insert({
    id: newId(),
    host_person_id: body.hostId,
    night_id: body.nightId || null,
    method,
    amount,
  });
  if (error) return NextResponse.json({ error: "Could not record that." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
