alter table topics add column if not exists youtube_url text not null default '';
alter table topics add column if not exists video_title text not null default '';
alter table topics add column if not exists channel_name text not null default '';
alter table topics add column if not exists duration text not null default '';

update topics
set youtube_url = video_url
where youtube_url = ''
  and video_placeholder = false
  and video_url <> '';

update topics
set video_url = ''
where video_placeholder = true
  and youtube_url = '';
