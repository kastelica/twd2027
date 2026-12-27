import { listTopicItems } from "./queries";
import type { Night } from "./types";

export async function questionsForNight(night: Night): Promise<string[]> {
  if (!night.topic_id) return [];
  return (await listTopicItems(night.topic_id))
    .filter((item) => item.kind === "question")
    .slice(0, 3)
    .map((item) => item.body);
}

export async function withNightQuestions(nights: Night[]) {
  return Promise.all(
    nights.map(async (night) => ({
      night,
      questions: await questionsForNight(night),
    })),
  );
}
