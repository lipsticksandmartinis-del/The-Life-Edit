-- Guided resets, one per ritual per day, saved step by step. Reflections are optional and private to their owner.
create table public.rituals (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  ritual text not null check (char_length(ritual) between 1 and 40), day date not null, step smallint not null default 0 check (step between 0 and 20),
  answers jsonb not null default '{}' check (jsonb_typeof(answers) = 'object' and pg_column_size(answers) < 100000), completed_at timestamptz,
  unique (user_id, ritual, day));
alter table public.rituals add constraint rituals_owner_key unique (user_id, id);
create trigger touch before update on public.rituals for each row execute function public.touch_updated_at();
alter table public.rituals enable row level security;
create policy "read own" on public.rituals for select to authenticated using ((select auth.uid()) = user_id);
create policy "add own" on public.rituals for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "edit own" on public.rituals for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "delete own" on public.rituals for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.rituals from anon;
grant select, insert, update, delete on public.rituals to authenticated;
