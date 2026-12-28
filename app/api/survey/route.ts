import { NextResponse } from "next/server";
import { isEmail, normalizeEmail } from "@/lib/ids";
import { addSurveyResponse, getNight, upsertPerson } from "@/lib/queries";

export const dynamic = "force-dynamic";

const CONVERSATION = ["Easy", "Slow to start", "Hard to get a word in"];
const TOPIC = ["Yes", "A little", "Not really"];
const AGAIN = ["Yes", "Maybe", "No"];

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Send a valid survey." }, { status: 400 });
  }

  const nightId = String(body.nightId ?? "").trim();
  const night = nightId ? await getNight(nightId) : null;
  if (!night || night.is_trial) {
    return NextResponse.json({ error: "Night not found." }, { status: 404 });
  }

  const conversation = String(body.conversation ?? "");
  const topicLanded = String(body.topicLanded ?? "");
  const comeAgain = String(body.comeAgain ?? "");
  const note = String(body.note ?? "").trim().slice(0, 500);
  const emailRaw = String(body.email ?? "").trim();
  const email = emailRaw ? normalizeEmail(emailRaw) : "";

  if (!CONVERSATION.includes(conversation) || !TOPIC.includes(topicLanded) || !AGAIN.includes(comeAgain)) {
    return NextResponse.json({ error: "Answer the three questions." }, { status: 400 });
  }
  if (email && !isEmail(email)) {
    return NextResponse.json({ error: "Enter a valid email, or leave it blank." }, { status: 400 });
  }

  try {
    await addSurveyResponse({
      nightId: night.id,
      conversation,
      topicLanded,
      comeAgain,
      note,
      email,
    });

    if (email) {
      await upsertPerson({ email, role: "member" });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    void error;
    return NextResponse.json(
      { error: "This form cannot save right now. Please try again in a moment." },
      { status: 500 },
    );
  }
}
