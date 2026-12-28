export const PERSON_ROLES = [
  "member",
  "guest",
  "host_applicant",
  "host",
  "venue_contact",
  "business_lead",
] as const;

export type PersonRole = (typeof PERSON_ROLES)[number];

export const HOST_STATUSES = ["applied", "trial", "active", "paused"] as const;
export type HostStatus = (typeof HOST_STATUSES)[number];

export const APPLICATION_STATUSES = [
  "new",
  "contacted",
  "trial",
  "host",
  "passed",
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export type Person = {
  id: string;
  name: string;
  email: string;
  city: string;
  notes: string;
  member_tier: string;
  created_at: string;
  updated_at: string;
  roles: PersonRole[];
};

export type Host = {
  person_id: string;
  status: HostStatus;
  regular_night: string;
  notes: string;
  name: string;
  email: string;
  city: string;
};

export type HostApplication = {
  id: string;
  person_id: string | null;
  name: string;
  email: string;
  phone: string;
  city: string;
  thursday_evenings: boolean;
  sunday_afternoons: boolean;
  why_host: string;
  experience: string;
  link: string;
  topic_from: string;
  heard_about: string;
  status: ApplicationStatus;
  notes: string;
  created_at: string;
  updated_at: string;
};

export type NightRecap = {
  id: string;
  night_id: string;
  headcount: number;
  how_it_went: string;
  anything_to_fix: string;
  created_at: string;
};

export type Venue = {
  id: string;
  name: string;
  city: string;
  contact_person_id: string | null;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  notes: string;
  quiet_enough: boolean | null;
  has_wifi: boolean | null;
  is_example: boolean;
};

export type Topic = {
  id: string;
  slug: string;
  title: string;
  video_url: string;
  youtube_url: string;
  video_title: string;
  channel_name: string;
  duration: string;
  video_placeholder: boolean;
  concept: string;
  host_tips: string;
  proposed: boolean;
  new_proposal: boolean;
};

export type TopicItem = {
  id: string;
  topic_id: string;
  position: number;
  kind: "question" | "poll";
  body: string;
  poll_kind: "choice" | "scale" | null;
  poll_options: string;
};

export type NightRecord = {
  id: string;
  slug: string;
  city: string;
  venue_id: string | null;
  host_person_id: string | null;
  deck_id: string | null;
  topic_id: string | null;
  starts_at: string;
  title: string;
  attendance_count: number | null;
  notes: string;
  is_example: boolean;
  is_trial: boolean;
  venue_tbc: boolean;
  guest_code: string;
  host_key: string;
  ticket_url: string;
  capacity: number;
};

export type Night = {
  id: string;
  slug: string;
  city: string;
  venue_id: string | null;
  host_person_id: string | null;
  deck_id: string | null;
  topic_id: string | null;
  starts_at: string;
  title: string;
  attendance_count: number | null;
  notes: string;
  is_example: boolean;
  is_trial: boolean;
  venue_tbc: boolean;
  guest_code: string;
  host_key: string;
  ticket_url: string;
  capacity: number;
  venue_name: string | null;
  host_name: string | null;
  topic_title: string | null;
  video_url: string | null;
  youtube_url: string | null;
  video_title: string | null;
  channel_name: string | null;
  duration: string | null;
  video_placeholder: boolean | null;
  concept: string | null;
  topic_proposed: boolean | null;
  topic_host_tips: string | null;
  rsvp_count: number;
};

export type LiveSlide =
  | {
      kind: "video";
      topic: string;
      youtubeUrl: string;
      videoTitle: string;
      channelName: string;
      duration: string;
    }
  | {
      kind: "host";
      slug: string;
      displayName: string;
      photoUrl: string;
      bio: string;
      hasTip: boolean;
    }
  | {
      kind: "concept";
      topic: string;
      concept: string;
      videoUrl: string;
      videoPlaceholder: boolean;
    }
  | { kind: "question"; id: string; body: string; position: number }
  | {
      kind: "poll";
      id: string;
      body: string;
      pollKind: "choice" | "scale";
      options: string[];
    }
  | { kind: "cue"; id: string; body: string; minutes: number | null }
  | { kind: "close"; topic: string };

export type PollResult = {
  value: string;
  count: number;
};
