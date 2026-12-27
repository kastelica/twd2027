create table if not exists survey_responses (
  id text primary key,
  night_id text not null references nights(id) on delete cascade,
  conversation text not null,
  topic_landed text not null,
  come_again text not null,
  note text not null default '',
  email text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists survey_responses_night_idx
  on survey_responses (night_id, created_at);
