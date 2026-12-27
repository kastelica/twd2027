create table if not exists topics (
  id text primary key,
  title text not null,
  video_url text not null default '',
  video_placeholder boolean not null default false,
  concept text not null default '',
  host_tips text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists topic_items (
  id text primary key,
  topic_id text not null references topics(id) on delete cascade,
  position integer not null,
  kind text not null check (kind in ('question', 'poll')),
  body text not null default '',
  poll_kind text check (poll_kind is null or poll_kind in ('choice', 'scale')),
  poll_options text not null default '[]'
);

alter table nights add column if not exists topic_id text references topics(id) on delete set null;

alter table poll_votes drop constraint if exists poll_votes_slide_id_fkey;

create index if not exists topic_items_topic_idx on topic_items (topic_id, position);
create index if not exists nights_topic_idx on nights (topic_id);
