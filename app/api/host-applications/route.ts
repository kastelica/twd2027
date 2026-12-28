import { NextResponse } from "next/server";
import { isEmail, normalizeEmail } from "@/lib/ids";
import { addHostApplication } from "@/lib/queries";
import { isSafeHttpUrl } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Send a valid form." }, { status: 400 });
  }

  const name = String(body.name ?? "").trim();
  const email = normalizeEmail(String(body.email ?? ""));
  const phone = String(body.phone ?? "").trim().slice(0, 40);
  const city = String(body.city ?? "").trim();
  const thursdayEvenings = Boolean(body.thursdayEvenings);
  const sundayAfternoons = Boolean(body.sundayAfternoons);
  const whyHost = String(body.whyHost ?? "").trim();
  const experience = String(body.experience ?? "").trim();
  const link = String(body.link ?? "").trim();
  const topicFrom = String(body.topicFrom ?? "").trim().slice(0, 200);
  const heardAbout = String(body.heardAbout ?? "").trim();

  if (!name || !isEmail(email) || !city || !whyHost || !heardAbout) {
    return NextResponse.json(
      { error: "Name, email, city, why you would host, and how you heard about TWD are required." },
      { status: 400 },
    );
  }
  if (!["San Diego", "Phoenix", "Other"].includes(city)) {
    return NextResponse.json({ error: "Choose a city." }, { status: 400 });
  }
  if (!thursdayEvenings && !sundayAfternoons) {
    return NextResponse.json(
      { error: "Say whether you can do Thursday evenings, Sunday afternoons, or both." },
      { status: 400 },
    );
  }
  if (link && !isSafeHttpUrl(link)) {
    return NextResponse.json({ error: "Use a full http or https link." }, { status: 400 });
  }

  try {
    await addHostApplication({
      name,
      email,
      phone,
      city,
      thursdayEvenings,
      sundayAfternoons,
      whyHost,
      experience,
      link,
      topicFrom,
      heardAbout,
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    void error;
    return NextResponse.json(
      { error: "This form cannot save right now. Please try again in a moment." },
      { status: 500 },
    );
  }
}
