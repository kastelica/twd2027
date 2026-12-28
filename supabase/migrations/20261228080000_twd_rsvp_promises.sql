-- RSVP promise checkboxes for schema twd only. Do not touch other schemas.
-- Apply this yourself. The app keeps working if these columns are still missing.

alter table twd.rsvps add column if not exists pay_at_door boolean not null default false;
alter table twd.rsvps add column if not exists show_up_commit boolean not null default false;
alter table twd.rsvps add column if not exists email_updates boolean not null default true;
