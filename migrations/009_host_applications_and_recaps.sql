create table if not exists host_applications (
  id text primary key,
  person_id text references people(id) on delete set null,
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
  status text not null default 'new' check (status in (
    'new',
    'contacted',
    'trial',
    'host',
    'passed'
  )),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists host_applications_status_idx
  on host_applications (status, created_at);

create table if not exists night_recaps (
  id text primary key,
  night_id text not null references nights(id) on delete cascade,
  headcount integer not null,
  how_it_went text not null,
  anything_to_fix text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists night_recaps_night_idx
  on night_recaps (night_id, created_at);
