import { NextResponse } from "next/server";
import { requestIsAdmin } from "@/lib/auth";
import { loadLive, nightFromHost } from "@/lib/live";
import {
  addGuestQuestion,
  buildLiveSlides,
  castVote,
  getNight,
  setQuestionStatus,
  setSlideIndex,
  startTimer,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

function hostKeyFrom(request: Request): string {
  const url = new URL(request.url);
  return url.searchParams.get("k") ?? request.headers.get("x-twd-host-key") ?? "";
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ nightId: string }> },
) {
  const { nightId } = await params;
  const night = await getNight(nightId);
  if (!night) return NextResponse.json({ error: "Session not found." }, { status: 404 });
  const key = hostKeyFrom(request);
  const host = (await requestIsAdmin(request)) || night.host_key === key;
  const guest = new URL(request.url).searchParams.get("g");
  if (!host && guest !== night.guest_code) {
    return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  }
  return NextResponse.json(await loadLive(night, { host }));
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ nightId: string }> },
) {
  const { nightId } = await params;
  const body = (await request.json()) as Record<string, unknown>;
  const action = String(body.action ?? "");
  const night = await getNight(nightId);
  if (!night) return NextResponse.json({ error: "Session not found." }, { status: 404 });

  try {
    if (action === "vote" || action === "ask") {
      if (String(body.guestCode ?? "") !== night.guest_code) {
        return NextResponse.json({ error: "Not allowed." }, { status: 403 });
      }
      if (action === "vote") {
        const slideId = String(body.slideId ?? "");
        const voterKey = String(body.voterKey ?? "").slice(0, 80);
        const value = String(body.value ?? "").slice(0, 120);
        if (!slideId || !voterKey || !value) {
          return NextResponse.json({ error: "Vote is incomplete." }, { status: 400 });
        }
        await castVote({ nightId, slideId, voterKey, value });
        return NextResponse.json({ ok: true });
      }
      const text = String(body.body ?? "").trim().slice(0, 500);
      if (!text) return NextResponse.json({ error: "Write a question." }, { status: 400 });
      await addGuestQuestion(nightId, text);
      return NextResponse.json({ ok: true });
    }

    const key = String(body.hostKey ?? hostKeyFrom(request));
    const allowed = (await requestIsAdmin(request)) || (await nightFromHost(nightId, key));
    if (!allowed) return NextResponse.json({ error: "Not allowed." }, { status: 403 });

    const slides = await buildLiveSlides(night);
    const live = await loadLive(night, { host: true });

    if (action === "next" || action === "back") {
      const delta = action === "next" ? 1 : -1;
      const next = Math.min(Math.max(live.slideIndex + delta, 0), slides.length - 1);
      await setSlideIndex(nightId, next);
      return NextResponse.json(await loadLive(night, { host: true }));
    }

    if (action === "goto") {
      const target = Number(body.slideIndex ?? 0);
      const next = Math.min(Math.max(Number.isFinite(target) ? target : 0, 0), slides.length - 1);
      await setSlideIndex(nightId, next);
      return NextResponse.json(await loadLive(night, { host: true }));
    }

    if (action === "timer") {
      const fallback = live.slide.kind === "cue" ? live.slide.minutes : 5;
      const minutes = Number(body.minutes ?? fallback ?? 5);
      await startTimer(nightId, Number.isFinite(minutes) && minutes > 0 ? minutes : 5);
      return NextResponse.json(await loadLive(night, { host: true }));
    }

    if (action === "question") {
      const id = String(body.id ?? "");
      const status = body.status === "done" ? "done" : "open";
      if (id) await setQuestionStatus(id, status);
      return NextResponse.json(await loadLive(night, { host: true }));
    }

    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save that.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
