-- Which Premium buttons are pressed and which planned features people want. Only short codes from the app fit in here: the checks refuse sentences, so no planner content can be stored.
alter table public.profiles add column premium jsonb not null default '{}' check (jsonb_typeof(premium) = 'object' and pg_column_size(premium) < 500);
create table public.premium_events (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  kind text not null check (kind in ('click', 'interest', 'invite', 'join')), place text not null check (place ~ '^[a-z-]{1,20}$'), item text not null default '' check (item ~ '^[a-z0-9-]{0,40}$'));
alter table public.premium_events add constraint premium_events_owner_key unique (user_id, id);
create trigger touch before update on public.premium_events for each row execute function public.touch_updated_at();
alter table public.premium_events enable row level security;
create policy "read own" on public.premium_events for select to authenticated using ((select auth.uid()) = user_id);
create policy "add own" on public.premium_events for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "edit own" on public.premium_events for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "delete own" on public.premium_events for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.premium_events from anon;
grant select, insert, update, delete on public.premium_events to authenticated;
-- For the owner, in the Supabase dashboard: totals without names. The app itself cannot read it.
create view public.premium_summary with (security_invoker = on) as
  select 'waitlist' as measure, 'everyone' as detail, count(*) as total, count(*) as people from public.premium_waitlist
  union all select 'most excited about', coalesce(nullif(interest, ''), 'no answer'), count(*), count(*) from public.premium_waitlist group by 2
  union all select 'button pressed in', place, count(*), count(distinct user_id) from public.premium_events where kind = 'click' group by 2
  union all select 'feature opened', item, count(*), count(distinct user_id) from public.premium_events where kind = 'interest' group by 2
  union all select 'invitation shown', 'once per person', count(*), count(distinct user_id) from public.premium_events where kind = 'invite'
  union all select 'joined from', place, count(*), count(distinct user_id) from public.premium_events where kind = 'join' group by 2
  order by 1, 3 desc;
revoke all on public.premium_summary from public, anon, authenticated;
