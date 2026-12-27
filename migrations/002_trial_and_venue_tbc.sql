alter table nights add column if not exists is_trial boolean not null default false;
alter table nights add column if not exists venue_tbc boolean not null default false;
