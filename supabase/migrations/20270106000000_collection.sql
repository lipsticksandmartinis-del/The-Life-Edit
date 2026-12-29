-- My Collection: which achievements and weekly challenges someone has earned (once earned, kept), and their display choices. Only adds things.
alter table public.profiles add column collection jsonb not null default '{}' check (jsonb_typeof(collection) = 'object' and pg_column_size(collection) < 2000);
create table public.achievements (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  key text not null check (char_length(key) between 1 and 60), unique (user_id, key));
create trigger touch before update on public.achievements for each row execute function public.touch_updated_at();
alter table public.achievements enable row level security;
create policy "read own" on public.achievements for select to authenticated using ((select auth.uid()) = user_id);
create policy "add own" on public.achievements for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "edit own" on public.achievements for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "delete own" on public.achievements for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.achievements from anon;
grant select, insert, update, delete on public.achievements to authenticated;
