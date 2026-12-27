import citiesJson from "@/data/cities.json";
import hostsJson from "@/data/hosts.json";
import nightsJson from "@/data/nights.json";
import peopleJson from "@/data/people.json";
import topicsJson from "@/data/topics.json";
import venuesJson from "@/data/venues.json";
import type { Host, Night, Person, Topic, TopicItem, Venue } from "./types";

export type TopicRecord = Topic & { questions: TopicItem[] };
export type NightRecord = Omit<
  Night,
  | "venue_name"
  | "host_name"
  | "topic_title"
  | "video_url"
  | "youtube_url"
  | "video_title"
  | "channel_name"
  | "duration"
  | "video_placeholder"
  | "concept"
  | "topic_proposed"
  | "topic_host_tips"
  | "rsvp_count"
>;
export type HostRecord = Omit<Host, "name" | "email" | "city">;

export const CITIES = citiesJson as string[];
export const VENUES = venuesJson as Venue[];
export const TOPICS = topicsJson as TopicRecord[];
export const NIGHTS = nightsJson as NightRecord[];
export const PEOPLE = peopleJson as Person[];
export const HOSTS = hostsJson as HostRecord[];
