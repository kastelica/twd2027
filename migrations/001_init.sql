create table if not exists people (
  id text primary key,
  name text not null default '',
  email text not null unique,
  city text not null default '',
  notes text not null default '',
  member_tier text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists person_roles (
  person_id text not null references people(id) on delete cascade,
  role text not null check (role in (
    'member',
    'guest',
    'host_applicant',
    'host',
    'venue_contact',
    'business_lead'
  )),
  primary key (person_id, role)
);

create table if not exists app_settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists form_submissions (
  id text primary key,
  person_id text references people(id) on delete set null,
  kind text not null check (kind in (
    'email_signup',
    'membership_interest',
    'host_interest',
    'rsvp'
  )),
  payload text not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists hosts (
  person_id text primary key references people(id) on delete cascade,
  status text not null check (status in ('applied', 'trial', 'active', 'paused')),
  regular_night text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists venues (
  id text primary key,
  name text not null,
  city text not null,
  contact_person_id text references people(id) on delete set null,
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

create table if not exists decks (
  id text primary key,
  topic text not null,
  intro_kind text not null check (intro_kind in ('youtube', 'prompt')),
  intro_youtube text not null default '',
  intro_prompt text not null default '',
  host_tips text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists deck_slides (
  id text primary key,
  deck_id text not null references decks(id) on delete cascade,
  position integer not null,
  kind text not null check (kind in ('question', 'poll', 'cue')),
  body text not null default '',
  poll_kind text check (poll_kind is null or poll_kind in ('choice', 'scale')),
  poll_options text not null default '[]',
  cue_minutes integer
);

create table if not exists nights (
  id text primary key,
  city text not null,
  venue_id text references venues(id) on delete set null,
  host_person_id text references people(id) on delete set null,
  deck_id text references decks(id) on delete set null,
  starts_at timestamptz not null,
  title text not null default '',
  attendance_count integer,
  notes text not null default '',
  is_example boolean not null default false,
  guest_code text not null unique,
  host_key text not null,
  ticket_url text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists rsvps (
  night_id text not null references nights(id) on delete cascade,
  person_id text not null references people(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (night_id, person_id)
);

create table if not exists live_sessions (
  night_id text primary key references nights(id) on delete cascade,
  slide_index integer not null default 0,
  timer_started_at timestamptz,
  timer_minutes integer,
  updated_at timestamptz not null default now()
);

create table if not exists poll_votes (
  night_id text not null references nights(id) on delete cascade,
  slide_id text not null references deck_slides(id) on delete cascade,
  voter_key text not null,
  value text not null,
  created_at timestamptz not null default now(),
  primary key (night_id, slide_id, voter_key)
);

create table if not exists guest_questions (
  id text primary key,
  night_id text not null references nights(id) on delete cascade,
  body text not null,
  status text not null default 'open' check (status in ('open', 'done')),
  created_at timestamptz not null default now()
);

create index if not exists person_roles_role_idx on person_roles (role);
create index if not exists nights_starts_at_idx on nights (starts_at);
create index if not exists nights_city_idx on nights (city);
create index if not exists deck_slides_deck_idx on deck_slides (deck_id, position);
create index if not exists form_submissions_kind_idx on form_submissions (kind, created_at);
