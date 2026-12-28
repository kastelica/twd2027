-- TWD login links. Schema twd only. Do not touch other schemas or Auth settings.

alter table twd.people add column if not exists auth_user_id uuid;

create unique index if not exists twd_people_auth_user_id_idx
  on twd.people (auth_user_id)
  where auth_user_id is not null;

create table if not exists twd.admins (
  email text primary key,
  created_at timestamptz not null default now()
);

insert into twd.admins (email)
values
  ('kastelica@gmail.com'),
  ('howdy@thinkingwhiledrinking.org'),
  ('rkleemann@gmail.com')
on conflict (email) do nothing;

alter table twd.admins enable row level security;

grant usage on schema twd to service_role;
grant all on table twd.people to service_role;
grant all on table twd.admins to service_role;
