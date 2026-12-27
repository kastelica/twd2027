-- TWD lives only in schema twd. Do not touch public, shp, hans, or aaron_queue.

create schema if not exists twd;

create table if not exists twd.cities (
  id text primary key,
  name text not null unique,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists twd.people (
  id text primary key,
  name text not null default '',
  email text not null unique,
  city text not null default '',
  notes text not null default '',
  member_tier text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists twd.person_roles (
  person_id text not null references twd.people(id) on delete cascade,
  role text not null check (role in (
    'member', 'guest', 'host_applicant', 'host', 'venue_contact', 'business_lead'
  )),
  primary key (person_id, role)
);

create table if not exists twd.members (
  id text primary key,
  email text not null unique,
  name text not null default '',
  status text not null default 'active' check (status in ('active', 'paused', 'cancelled')),
  plan text not null default 'monthly' check (plan in ('monthly', 'yearly')),
  source text not null default 'eventship',
  started_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists twd.hosts (
  person_id text primary key references twd.people(id) on delete cascade,
  status text not null check (status in ('applied', 'trial', 'active', 'paused')),
  regular_night text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists twd.venues (
  id text primary key,
  name text not null,
  city text not null,
  contact_person_id text references twd.people(id) on delete set null,
  contact_name text not null default '',
  contact_email text not null default '',
  contact_phone text not null default '',
  notes text not null default '',
  quiet_enough boolean,
  has_wifi boolean,
  is_example boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists twd.topics (
  id text primary key,
  title text not null,
  video_url text not null default '',
  youtube_url text not null default '',
  video_title text not null default '',
  channel_name text not null default '',
  duration text not null default '',
  video_placeholder boolean not null default false,
  concept text not null default '',
  host_tips text not null default '',
  proposed boolean not null default true,
  new_proposal boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists twd.topic_items (
  id text primary key,
  topic_id text not null references twd.topics(id) on delete cascade,
  position integer not null,
  kind text not null check (kind in ('question', 'poll')),
  body text not null default '',
  poll_kind text check (poll_kind is null or poll_kind in ('choice', 'scale')),
  poll_options text not null default '[]',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists twd.nights (
  id text primary key,
  city text not null,
  venue_id text references twd.venues(id) on delete set null,
  host_person_id text references twd.people(id) on delete set null,
  topic_id text references twd.topics(id) on delete set null,
  starts_at timestamptz not null,
  title text not null default '',
  attendance_count integer,
  notes text not null default '',
  is_example boolean not null default false,
  is_trial boolean not null default false,
  venue_tbc boolean not null default true,
  guest_code text not null unique,
  host_key text not null,
  ticket_url text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists twd.host_applications (
  id text primary key,
  person_id text references twd.people(id) on delete set null,
  name text not null,
  email text not null,
  phone text not null default '',
  city text not null,
  thursday_evenings boolean not null default false,
  sunday_afternoons boolean not null default false,
  why_host text not null,
  experience text not null default '',
  link text not null default '',
  topic_from text not null default '',
  heard_about text not null default '',
  status text not null default 'new' check (status in ('new', 'contacted', 'trial', 'host', 'passed')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists twd.rsvps (
  night_id text not null references twd.nights(id) on delete cascade,
  person_id text not null references twd.people(id) on delete cascade,
  email text not null default '',
  member_free boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (night_id, person_id)
);

create table if not exists twd.surveys (
  id text primary key,
  night_id text not null references twd.nights(id) on delete cascade,
  conversation text not null,
  topic_landed text not null,
  come_again text not null,
  note text not null default '',
  email text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists twd.recaps (
  id text primary key,
  night_id text not null references twd.nights(id) on delete cascade,
  headcount integer not null,
  how_it_went text not null,
  anything_to_fix text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists twd.live_sessions (
  night_id text primary key references twd.nights(id) on delete cascade,
  slide_index integer not null default 0,
  timer_started_at timestamptz,
  timer_minutes integer,
  updated_at timestamptz not null default now()
);

create table if not exists twd.poll_votes (
  night_id text not null references twd.nights(id) on delete cascade,
  slide_id text not null,
  voter_key text not null,
  value text not null,
  created_at timestamptz not null default now(),
  primary key (night_id, slide_id, voter_key)
);

create table if not exists twd.guest_questions (
  id text primary key,
  night_id text not null references twd.nights(id) on delete cascade,
  body text not null,
  status text not null default 'open' check (status in ('open', 'done')),
  created_at timestamptz not null default now()
);

create table if not exists twd.signups (
  id text primary key,
  person_id text references twd.people(id) on delete set null,
  kind text not null check (kind in (
    'email_signup', 'membership_interest', 'host_interest', 'rsvp', 'contact', 'business'
  )),
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists twd.contact_messages (
  id text primary key,
  name text not null default '',
  email text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists twd.business_leads (
  id text primary key,
  name text not null default '',
  email text not null,
  company text not null default '',
  city text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists twd.settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

create index if not exists twd_people_email_idx on twd.people (email);
create index if not exists twd_members_email_idx on twd.members (email);
create index if not exists twd_members_status_idx on twd.members (status);
create index if not exists twd_venues_city_idx on twd.venues (city);
create index if not exists twd_topic_items_topic_idx on twd.topic_items (topic_id, position);
create index if not exists twd_nights_starts_at_idx on twd.nights (starts_at);
create index if not exists twd_nights_city_idx on twd.nights (city);
create index if not exists twd_nights_topic_idx on twd.nights (topic_id);
create index if not exists twd_nights_venue_idx on twd.nights (venue_id);
create index if not exists twd_host_applications_status_idx on twd.host_applications (status, created_at);
create index if not exists twd_rsvps_email_idx on twd.rsvps (email, created_at);
create index if not exists twd_rsvps_member_free_idx on twd.rsvps (email, member_free, created_at);
create index if not exists twd_surveys_night_idx on twd.surveys (night_id, created_at);
create index if not exists twd_recaps_night_idx on twd.recaps (night_id, created_at);
create index if not exists twd_guest_questions_night_idx on twd.guest_questions (night_id, created_at);
create index if not exists twd_signups_kind_idx on twd.signups (kind, created_at);
create index if not exists twd_person_roles_role_idx on twd.person_roles (role);

alter table twd.cities enable row level security;
alter table twd.people enable row level security;
alter table twd.person_roles enable row level security;
alter table twd.members enable row level security;
alter table twd.hosts enable row level security;
alter table twd.venues enable row level security;
alter table twd.topics enable row level security;
alter table twd.topic_items enable row level security;
alter table twd.nights enable row level security;
alter table twd.host_applications enable row level security;
alter table twd.rsvps enable row level security;
alter table twd.surveys enable row level security;
alter table twd.recaps enable row level security;
alter table twd.live_sessions enable row level security;
alter table twd.poll_votes enable row level security;
alter table twd.guest_questions enable row level security;
alter table twd.signups enable row level security;
alter table twd.contact_messages enable row level security;
alter table twd.business_leads enable row level security;
alter table twd.settings enable row level security;
