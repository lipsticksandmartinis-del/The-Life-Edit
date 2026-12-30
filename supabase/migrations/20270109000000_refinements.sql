-- V2 refinements. Only adds things: nothing stored today is changed or removed, and the previous version of the app keeps working while this is in place.

-- ---------------------------------------------------------------- chapters, scrapbook, books, films
alter table public.chapters add column cover text not null default '' check (char_length(cover) <= 40);
alter table public.memories add column sticker text not null default '' check (char_length(sticker) <= 40), add column paper text not null default '' check (char_length(paper) <= 20);
alter table public.books add column genre text not null default '' check (char_length(genre) <= 60);
-- Where a person says they will watch something: [{"name": "Netflix", "url": "https://…"}]. Chosen by hand, never looked up. Only web links are accepted.
alter table public.watchlist add column platforms jsonb not null default '[]' check (
  jsonb_typeof(platforms) = 'array' and jsonb_array_length(platforms) <= 20 and pg_column_size(platforms) < 16000
  and not jsonb_path_exists(platforms, '$[*] ? (@.type() != "object" || !(exists(@.name)) || @.name.type() != "string" || @.name == "")')
  and not jsonb_path_exists(platforms, '$[*].url ? (@.type() != "string" || (@ != "" && !(@ like_regex "^https?://[^\\s]+$" flag "i")))'));

-- ---------------------------------------------------------------- the Inspiration Archive: links and words only
alter table public.categories drop constraint categories_kind_check;
alter table public.categories add constraint categories_kind_check check (kind in ('task','income','expense','goal','idea','audit','evidence','memory','experience','inspiration'));
create table public.inspirations (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  title text not null check (char_length(title) between 1 and 200), url text not null check (char_length(url) <= 2000 and url ~* '^https?://[^\s]+$'),
  kind text not null default 'other' check (kind in ('board','pin','instagram','article','video','wishlist','other')), note text not null default '' check (char_length(note) <= 5000), category_id uuid);
alter table public.inspirations add constraint inspirations_owner_key unique (user_id, id);
create trigger touch before update on public.inspirations for each row execute function public.touch_updated_at();
alter table public.inspirations enable row level security;
create policy "read own" on public.inspirations for select to authenticated using ((select auth.uid()) = user_id);
create policy "add own" on public.inspirations for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "edit own" on public.inspirations for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "delete own" on public.inspirations for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.inspirations from anon;
grant select, insert, update, delete on public.inspirations to authenticated;
alter table public.inspirations add constraint inspirations_category_id_fkey foreign key (user_id, category_id) references public.categories (user_id, id) on delete set null (category_id);
create index inspirations_category_id_idx on public.inspirations (category_id);

-- ---------------------------------------------------------------- waitlist: what was agreed to, and an address that follows the account
alter table public.premium_waitlist add column consent text not null default '' check (char_length(consent) <= 400), add column consented_at timestamptz not null default now();
-- People can change what they are excited about. The address and the consent record are set once, by joining.
revoke update on public.premium_waitlist from authenticated;
grant update (interest) on public.premium_waitlist to authenticated;
drop policy "edit own" on public.premium_waitlist;
create policy "edit own" on public.premium_waitlist for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy "add own" on public.premium_waitlist;
create policy "add own" on public.premium_waitlist for insert to authenticated with check ((select auth.uid()) = user_id and lower(email) = lower((select auth.jwt()) ->> 'email') and char_length(consent) >= 20);

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create function private.follow_email() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  begin update public.premium_waitlist set email = new.email where user_id = new.id and new.email is not null; exception when unique_violation then null; end;
  return new;
end $$;
revoke all on function private.follow_email() from public, anon, authenticated;
create trigger waitlist_follows_email after update of email on auth.users for each row when (old.email is distinct from new.email) execute function private.follow_email();

-- ---------------------------------------------------------------- limits on what fits in a field
-- Generous, and "not valid" so that anything already stored is left alone.
do $$
declare c record; n int;
begin
  for c in select a.attrelid::regclass::text as tab, r.relname as t, a.attname as col, y.typname as typ
    from pg_attribute a join pg_class r on r.oid = a.attrelid join pg_type y on y.oid = a.atttypid
    where r.relnamespace = 'public'::regnamespace and r.relkind = 'r' and a.attnum > 0 and not a.attisdropped and y.typname in ('text', 'jsonb', '_int2')
      and not exists (select 1 from pg_constraint k where k.conrelid = r.oid and k.contype = 'c' and a.attnum = any (k.conkey))
  loop
    if c.typ = 'text' then
      n := case when c.col in ('description','body','notes','note','reflection','review','why','rules','actions','suggestion','intention') then 20000 else 500 end;
      execute format('alter table public.%I add constraint %I check (char_length(%I) <= %s) not valid', c.t, c.t || '_' || c.col || '_size', c.col, n);
    elsif c.typ = 'jsonb' then execute format('alter table public.%I add constraint %I check (pg_column_size(%I) <= 100000) not valid', c.t, c.t || '_' || c.col || '_size', c.col);
    else execute format('alter table public.%I add constraint %I check (cardinality(%I) <= 31) not valid', c.t, c.t || '_' || c.col || '_size', c.col);
    end if;
  end loop;
end $$;

-- ---------------------------------------------------------------- how much one account may store, how fast it may write, and what changed
-- One row per account, out of the app's reach. `versions` counts changes per table so a device can ask "what is new?" in one small request instead of downloading every table again.
create table private.account_state (
  user_id uuid primary key references auth.users(id) on delete cascade, bytes bigint not null default 0,
  window_start timestamptz not null default now(), writes int not null default 0, versions jsonb not null default '{}');
create function private.count_writes() returns trigger language plpgsql security definer set search_path = '' as $$
declare r record; s private.account_state;
begin
  if tg_op = 'INSERT' then
    for r in select user_id, sum(octet_length(n::text)) as d from new_rows n group by user_id loop
      insert into private.account_state as a (user_id, bytes, writes, versions) values (r.user_id, r.d, 1, jsonb_build_object(tg_table_name, 1))
        on conflict (user_id) do update set bytes = a.bytes + r.d, versions = jsonb_set(a.versions, array[tg_table_name::text], to_jsonb(coalesce((a.versions ->> tg_table_name)::bigint, 0) + 1)),
          writes = case when a.window_start < now() - interval '1 minute' then 1 else a.writes + 1 end, window_start = case when a.window_start < now() - interval '1 minute' then now() else a.window_start end
        returning * into s;
      -- Only people using the app are held to the limits, not a restore run by the owner.
      if auth.uid() is not null and pg_trigger_depth() = 1 then
        if s.bytes > 25000000 then raise exception 'This planner is full.' using errcode = 'PT413'; end if;
        if s.writes > 1200 then raise exception 'Too many changes at once.' using errcode = 'PT429'; end if;
      end if;
    end loop;
  elsif tg_op = 'UPDATE' then
    for r in select user_id, sum(d) as d from (select user_id, octet_length(n::text) as d from new_rows n union all select user_id, -octet_length(o::text) from old_rows o) x group by user_id loop
      update private.account_state a set bytes = greatest(0, a.bytes + r.d), versions = jsonb_set(a.versions, array[tg_table_name::text], to_jsonb(coalesce((a.versions ->> tg_table_name)::bigint, 0) + 1)),
          writes = case when a.window_start < now() - interval '1 minute' then 1 else a.writes + 1 end, window_start = case when a.window_start < now() - interval '1 minute' then now() else a.window_start end
        where a.user_id = r.user_id returning * into s;
      if auth.uid() is not null and pg_trigger_depth() = 1 then
        if s.bytes > 25000000 and r.d > 0 then raise exception 'This planner is full.' using errcode = 'PT413'; end if;
        if s.writes > 1200 then raise exception 'Too many changes at once.' using errcode = 'PT429'; end if;
      end if;
    end loop;
  else
    for r in select user_id, sum(octet_length(o::text)) as d from old_rows o group by user_id loop
      update private.account_state a set bytes = greatest(0, a.bytes - r.d), versions = jsonb_set(a.versions, array[tg_table_name::text], to_jsonb(coalesce((a.versions ->> tg_table_name)::bigint, 0) + 1)) where a.user_id = r.user_id;
    end loop;
  end if;
  return null;
end $$;
revoke all on function private.count_writes() from public, anon, authenticated;
do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' order by 1 loop
    execute format('create trigger count_insert after insert on public.%I referencing new table as new_rows for each statement execute function private.count_writes()', t);
    execute format('create trigger count_update after update on public.%I referencing old table as old_rows new table as new_rows for each statement execute function private.count_writes()', t);
    execute format('create trigger count_delete after delete on public.%I referencing old table as old_rows for each statement execute function private.count_writes()', t);
  end loop;
end $$;
-- Works the totals out again from what is stored: once now, and after a restore.
create function private.recount() returns void language plpgsql set search_path = '' as $$
declare t text; q text := '';
begin
  for t in select tablename from pg_catalog.pg_tables where schemaname = 'public' order by 1 loop
    q := q || case when q = '' then '' else ' union all ' end || format('select user_id, sum(octet_length(x::text)) as d from public.%I x group by user_id', t);
  end loop;
  execute 'insert into private.account_state as a (user_id, bytes) select u.id, coalesce(sum(z.d), 0) from auth.users u left join (' || q || ') z on z.user_id = u.id group by u.id on conflict (user_id) do update set bytes = excluded.bytes';
end $$;
revoke all on function private.recount() from public, anon, authenticated;
select private.recount();
-- The one question a device may ask: how many times has each of my tables changed?
create function public.what_changed() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce((select versions from private.account_state where user_id = auth.uid()), '{}'::jsonb) $$;
revoke all on function public.what_changed() from public, anon;
grant execute on function public.what_changed() to authenticated;

-- ---------------------------------------------------------------- for the owner's dashboard
-- Photo files that belong to nobody (their account or record is gone). `scripts/cleanup-files.mjs` removes them.
create view private.leftover_files with (security_invoker = on) as
  select o.name, o.created_at, case when u.id is null then 'account deleted' else 'no record' end as why from storage.objects o
  left join auth.users u on u.id::text = (storage.foldername(o.name))[1] left join public.media m on m.path = o.name where o.bucket_id = 'media' and (u.id is null or m.id is null);
-- The app only ever reads, adds, edits and deletes rows.
revoke truncate, references, trigger on all tables in schema public from authenticated, anon;
