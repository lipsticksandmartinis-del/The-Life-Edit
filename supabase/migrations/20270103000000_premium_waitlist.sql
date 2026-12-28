-- People who asked to hear when Premium launches. One entry per account, always with that account's own address, so nobody can add someone else.
create table public.premium_waitlist (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  email text not null check (char_length(email) between 3 and 320), interest text not null default '' check (char_length(interest) <= 40),
  unique (user_id));
create unique index premium_waitlist_email_idx on public.premium_waitlist (lower(email));
alter table public.premium_waitlist add constraint premium_waitlist_owner_key unique (user_id, id);
create trigger touch before update on public.premium_waitlist for each row execute function public.touch_updated_at();
alter table public.premium_waitlist enable row level security;
create policy "read own" on public.premium_waitlist for select to authenticated using ((select auth.uid()) = user_id);
create policy "add own" on public.premium_waitlist for insert to authenticated with check ((select auth.uid()) = user_id and lower(email) = lower((select auth.jwt()) ->> 'email'));
create policy "edit own" on public.premium_waitlist for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id and lower(email) = lower((select auth.jwt()) ->> 'email'));
create policy "delete own" on public.premium_waitlist for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.premium_waitlist from anon;
grant select, insert, update, delete on public.premium_waitlist to authenticated;
