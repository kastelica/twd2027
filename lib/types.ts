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

export type Deck = {
  id: string;
  topic: string;
  intro_kind: "youtube" | "prompt";
  intro_youtube: string;
  intro_prompt: string;
  host_tips: string;
};

export type DeckSlide = {
  id: string;
  deck_id: string;
  position: number;
  kind: "question" | "poll" | "cue";
  body: string;
  poll_kind: "choice" | "scale" | null;
  poll_options: string;
  cue_minutes: number | null;
};

export type Night = {
  id: string;
  city: string;
  venue_id: string | null;
  host_person_id: string | null;
  deck_id: string | null;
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
  venue_name: string | null;
  host_name: string | null;
  deck_topic: string | null;
  rsvp_count: number;
};

export type LiveSlide =
  | { kind: "welcome"; topic: string }
  | { kind: "intro"; topic: string; introKind: "youtube" | "prompt"; youtube: string; prompt: string }
  | { kind: "question"; id: string; body: string }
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
