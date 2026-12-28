import { NextResponse } from "next/server";
import { pingDatabase } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const result = await pingDatabase();
  return NextResponse.json(result, { status: result.db === "ok" ? 200 : 503 });
}
