import { nightDateParts, timeZoneForCity } from "./format";

export type NightTiming = {
  windowLabel: string;
  arriveBy: string;
  cues: { clock: string; label: string }[];
};

function clockAt(iso: string, city: string, addMinutes: number): string {
  const date = new Date(new Date(iso).getTime() + addMinutes * 60_000);
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: timeZoneForCity(city),
  }).format(date);
}

export function nightTiming(iso: string, city: string): NightTiming {
  const start = nightDateParts(iso, city);
  const end = clockAt(iso, city, 120);
  return {
    windowLabel: `${start.weekday} ${start.time} to ${end}`,
    arriveBy: clockAt(iso, city, -30),
    cues: [
      { clock: clockAt(iso, city, 0), label: "Welcome and quick intros" },
      { clock: clockAt(iso, city, 10), label: "Play the video" },
      { clock: clockAt(iso, city, 20), label: "Give the concept" },
      { clock: clockAt(iso, city, 25), label: "Questions, one at a time" },
      { clock: clockAt(iso, city, 60), label: "Break around the midpoint" },
      { clock: clockAt(iso, city, 70), label: "Back to the questions" },
      { clock: clockAt(iso, city, 100), label: "Wrap-up round, one takeaway each" },
      { clock: clockAt(iso, city, 110), label: "Survey QR and next topic" },
    ],
  };
}

export function slideTimingCue(
  slide: { kind: string; position?: number },
  questionCount: number,
): string {
  if (slide.kind === "video") return "Play the video, then introduce the host.";
  if (slide.kind === "host") return "Introduce the host, then give the concept.";
  if (slide.kind === "concept") return "Give the concept, then take the first question.";
  if (slide.kind === "question") {
    const position = slide.position ?? 1;
    if (position === Math.ceil(questionCount / 2)) {
      return `Question ${position} of ${questionCount}. Break around the midpoint after this.`;
    }
    return `Question ${position} of ${questionCount}. One at a time. Draw out quiet people.`;
  }
  if (slide.kind === "close") {
    return "Wrap-up round, show the survey QR, announce the next topic.";
  }
  return "Keep the topic from drifting. Call TWD HQ if you get stuck.";
}
