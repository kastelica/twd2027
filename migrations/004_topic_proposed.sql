alter table topics add column if not exists proposed boolean not null default false;
alter table topics add column if not exists new_proposal boolean not null default false;
