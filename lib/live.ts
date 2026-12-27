import {
  buildLiveSlides,
  getLiveSession,
  getNight,
  getNightByCode,
  listGuestQuestions,
  listUpcomingNights,
  pollResults,
} from "./queries";
import { nightTiming, slideTimingCue } from "./host-timing";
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
  videoUrl: string | null;
  videoPlaceholder: boolean;
  hostTips?: string;
  timingCue?: string;
  timing?: ReturnType<typeof nightTiming>;
  startsAt?: string;
  city?: string;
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
    title: night.topic_title || night.title,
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
    videoUrl: night.youtube_url,
    videoPlaceholder: !night.youtube_url,
  };
  if (opts.host) {
    payload.hostTips = night.topic_host_tips ?? "";
    payload.questions = await listGuestQuestions(night.id);
    payload.startsAt = night.starts_at;
    payload.city = night.city;
    payload.timing = nightTiming(night.starts_at, night.city);
    const questionCount = slides.filter((item) => item.kind === "question").length;
    payload.timingCue = slideTimingCue(slide, questionCount);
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
