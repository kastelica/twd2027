import { youtubeId } from "./youtube";
import {
  buildLiveSlides,
  getLiveSession,
  getNight,
  getNightByCode,
  listGuestQuestions,
  listUpcomingNights,
  pollResults,
} from "./queries";
import type { LiveSlide, Night, PollResult } from "./types";

export type LivePayload = {
  nightId: string;
  title: string;
  guestCode: string;
  slideIndex: number;
  slideCount: number;
  slide: LiveSlide;
  poll: { total: number; results: PollResult[] } | null;
  timer: { startedAt: string | null; minutes: number | null };
  nextNights: {
    id: string;
    title: string;
    starts_at: string;
    venue_name: string | null;
    city: string;
  }[];
  youtubeId: string | null;
  hostTips?: string;
  questions?: { id: string; body: string; status: string; created_at: string }[];
};

export async function loadLive(
  night: Night,
  opts: { host?: boolean } = {},
): Promise<LivePayload> {
  const slides = await buildLiveSlides(night);
  const session = await getLiveSession(night.id);
  const slideIndex = Math.min(Math.max(session.slide_index, 0), slides.length - 1);
  const slide = slides[slideIndex] ?? slides[0];
  let poll: LivePayload["poll"] = null;
  if (slide.kind === "poll") {
    const results = await pollResults(night.id, slide.id);
    const counts = new Map(results.map((row) => [row.value, row.count]));
    const filled = slide.options.map((value) => ({
      value,
      count: counts.get(value) ?? 0,
    }));
    poll = {
      total: filled.reduce((sum, row) => sum + row.count, 0),
      results: filled,
    };
  }
  const upcoming = await listUpcomingNights(night.city);
  const payload: LivePayload = {
    nightId: night.id,
    title: night.deck_topic || night.title,
    guestCode: night.guest_code,
    slideIndex,
    slideCount: slides.length,
    slide,
    poll,
    timer: {
      startedAt: session.timer_started_at,
      minutes: session.timer_minutes,
    },
    nextNights: upcoming
      .filter((item) => item.id !== night.id)
      .slice(0, 4)
      .map((item) => ({
        id: item.id,
        title: item.title,
        starts_at: item.starts_at,
        venue_name: item.venue_name,
        city: item.city,
      })),
    youtubeId: slide.kind === "intro" ? youtubeId(slide.youtube) : null,
  };
  if (opts.host) {
    const { getDeck } = await import("./queries");
    payload.hostTips = night.deck_id ? ((await getDeck(night.deck_id))?.host_tips ?? "") : "";
    payload.questions = await listGuestQuestions(night.id);
  }
  return payload;
}

export async function nightFromHost(nightId: string, hostKey: string): Promise<Night | null> {
  const night = await getNight(nightId);
  if (!night || night.host_key !== hostKey) return null;
  return night;
}

export async function nightFromGuest(code: string): Promise<Night | null> {
  return getNightByCode(code);
}
