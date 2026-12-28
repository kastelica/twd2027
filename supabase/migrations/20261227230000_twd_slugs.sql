-- Add readable slugs for twd nights and topics. Do not touch other schemas.

alter table twd.nights add column if not exists slug text;
alter table twd.topics add column if not exists slug text;

create or replace function twd.slugify(input text)
returns text
language sql
immutable
as $$
  select trim(both '-' from regexp_replace(lower(regexp_replace(replace(replace(coalesce(input, ''), '''', ''), '’', ''), '[^a-zA-Z0-9]+', '-', 'g')), '-{2,}', '-', 'g'));
$$;

create or replace function twd.night_slug(p_city text, p_starts_at timestamptz, p_title text)
returns text
language plpgsql
immutable
as $$
declare
  local_ts timestamp;
  months text[] := array['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
  base text;
begin
  local_ts := p_starts_at at time zone case when p_city = 'Phoenix' then 'America/Phoenix' else 'America/Los_Angeles' end;
  base := months[extract(month from local_ts)::int] || '-' || extract(day from local_ts)::int::text || '-' || coalesce(nullif(twd.slugify(p_title), ''), 'night');
  if p_city = 'San Diego' then
    return base;
  end if;
  return coalesce(nullif(twd.slugify(p_city), ''), 'city') || '-' || base;
end;
$$;

do $$
declare
  rec record;
  candidate text;
  n integer;
begin
  for rec in
    select id, title from twd.topics order by title, id
  loop
    candidate := coalesce(nullif(twd.slugify(rec.title), ''), 'topic');
    n := 2;
    while exists (select 1 from twd.topics where slug = candidate and id <> rec.id) loop
      candidate := coalesce(nullif(twd.slugify(rec.title), ''), 'topic') || '-' || n::text;
      n := n + 1;
    end loop;
    update twd.topics set slug = candidate, updated_at = now() where id = rec.id and (slug is null or slug = '');
  end loop;

  for rec in
    select id, city, starts_at, title from twd.nights order by starts_at, id
  loop
    candidate := twd.night_slug(rec.city, rec.starts_at, rec.title);
    n := 2;
    while exists (select 1 from twd.nights where slug = candidate and id <> rec.id) loop
      candidate := twd.night_slug(rec.city, rec.starts_at, rec.title) || '-' || n::text;
      n := n + 1;
    end loop;
    update twd.nights set slug = candidate, updated_at = now() where id = rec.id and (slug is null or slug = '');
  end loop;
end;
$$;

alter table twd.topics alter column slug set not null;
alter table twd.nights alter column slug set not null;

create unique index if not exists twd_topics_slug_uidx on twd.topics (slug);
create unique index if not exists twd_nights_slug_uidx on twd.nights (slug);

create or replace function twd.set_topic_slug()
returns trigger
language plpgsql
as $$
declare
  candidate text;
  n integer := 2;
begin
  if new.slug is null or new.slug = '' then
    candidate := coalesce(nullif(twd.slugify(new.title), ''), 'topic');
    while exists (select 1 from twd.topics where slug = candidate and id <> new.id) loop
      candidate := coalesce(nullif(twd.slugify(new.title), ''), 'topic') || '-' || n::text;
      n := n + 1;
    end loop;
    new.slug := candidate;
  end if;
  return new;
end;
$$;

create or replace function twd.set_night_slug()
returns trigger
language plpgsql
as $$
declare
  candidate text;
  n integer := 2;
begin
  if new.slug is null or new.slug = '' then
    candidate := twd.night_slug(new.city, new.starts_at, new.title);
    while exists (select 1 from twd.nights where slug = candidate and id <> new.id) loop
      candidate := twd.night_slug(new.city, new.starts_at, new.title) || '-' || n::text;
      n := n + 1;
    end loop;
    new.slug := candidate;
  end if;
  return new;
end;
$$;

drop trigger if exists twd_topics_set_slug on twd.topics;
create trigger twd_topics_set_slug
before insert or update of title, slug on twd.topics
for each row execute function twd.set_topic_slug();

drop trigger if exists twd_nights_set_slug on twd.nights;
create trigger twd_nights_set_slug
before insert or update of city, starts_at, title, slug on twd.nights
for each row execute function twd.set_night_slug();
