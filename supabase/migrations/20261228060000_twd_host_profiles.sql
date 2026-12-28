-- Host jobs, profiles, ratings, and tip taps. Schema twd only.

alter table twd.hosts add column if not exists slug text;
alter table twd.hosts add column if not exists photo_url text not null default '';
alter table twd.hosts add column if not exists bio text not null default '';
alter table twd.hosts add column if not exists why_host text not null default '';
alter table twd.hosts add column if not exists favorite_topic text not null default '';
alter table twd.hosts add column if not exists neighborhood text not null default '';
alter table twd.hosts add column if not exists intro_video_url text not null default '';
alter table twd.hosts add column if not exists venmo text not null default '';
alter table twd.hosts add column if not exists cash_app text not null default '';
alter table twd.hosts add column if not exists paypal text not null default '';

create unique index if not exists twd_hosts_slug_idx
  on twd.hosts (slug)
  where slug is not null and slug <> '';

create table if not exists twd.host_candidates (
  id text primary key,
  name text not null,
  email text not null,
  phone text not null default '',
  neighborhood text not null default '',
  thu_evenings boolean not null default false,
  sun_afternoons boolean not null default false,
  why_host text not null default '',
  group_link text not null default '',
  video_link text not null default '',
  heard_about text not null default '',
  status text not null default 'new' check (status in ('new', 'reviewing', 'interview', 'trial', 'hired', 'passed')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists twd.host_ratings (
  id text primary key,
  night_id text not null references twd.nights(id) on delete cascade,
  host_person_id text not null references twd.people(id) on delete cascade,
  person_id text references twd.people(id) on delete set null,
  email text not null default '',
  rating integer not null check (rating between 1 and 5),
  comment text not null default '',
  created_at timestamptz not null default now()
);

create unique index if not exists twd_host_ratings_once_idx
  on twd.host_ratings (night_id, email)
  where email <> '';

create table if not exists twd.tip_clicks (
  id text primary key,
  host_person_id text not null references twd.people(id) on delete cascade,
  night_id text references twd.nights(id) on delete set null,
  method text not null check (method in ('venmo', 'cash_app', 'paypal')),
  amount integer not null,
  created_at timestamptz not null default now()
);

alter table twd.host_candidates enable row level security;
alter table twd.host_ratings enable row level security;
alter table twd.tip_clicks enable row level security;

grant usage on schema twd to service_role;
grant all on table twd.hosts to service_role;
grant all on table twd.host_candidates to service_role;
grant all on table twd.host_ratings to service_role;
grant all on table twd.tip_clicks to service_role;
