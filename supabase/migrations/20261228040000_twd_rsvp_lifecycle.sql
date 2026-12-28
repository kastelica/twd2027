-- RSVP lifecycle for schema twd only. Do not touch other schemas.

alter table twd.nights add column if not exists capacity integer not null default 25;

alter table twd.rsvps add column if not exists status text not null default 'going';

alter table twd.rsvps drop constraint if exists rsvps_status_check;
alter table twd.rsvps add constraint rsvps_status_check
  check (status in ('going', 'waitlist', 'canceled', 'attended', 'no_show'));

create index if not exists twd_rsvps_night_status_idx on twd.rsvps (night_id, status, created_at);

create table if not exists twd.rsvp_emails (
  id text primary key,
  night_id text not null references twd.nights(id) on delete cascade,
  person_id text not null references twd.people(id) on delete cascade,
  email_type text not null check (email_type in (
    'confirmation', 'reminder', 'waitlist_promotion', 'cancel', 'post_night', 'admin_blast'
  )),
  sent_at timestamptz not null default now()
);

create index if not exists twd_rsvp_emails_lookup_idx
  on twd.rsvp_emails (night_id, person_id, email_type, sent_at);

create unique index if not exists twd_rsvp_emails_once_idx
  on twd.rsvp_emails (night_id, person_id, email_type)
  where email_type in ('reminder', 'post_night');

alter table twd.rsvp_emails enable row level security;

grant usage on schema twd to service_role;
grant all on table twd.nights to service_role;
grant all on table twd.rsvps to service_role;
grant all on table twd.rsvp_emails to service_role;
grant all on table twd.people to service_role;
