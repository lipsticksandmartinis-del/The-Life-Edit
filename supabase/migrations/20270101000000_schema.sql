-- The Life Edit: schema, integrity, row level security, private storage.
-- Conventions: colours are theme keys, money is bigint thousandths, planner dates are wall-clock date/time.
set check_function_bodies = off;


create table public.profiles (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  preferred_name text not null default '' check (char_length(preferred_name) <= 60),
  initials text not null default '' check (char_length(initials) <= 4),
  personal_title text not null default '' check (char_length(personal_title) <= 80),
  manifestation text not null default '' check (char_length(manifestation) <= 280),
  manifesto text not null default '' check (char_length(manifesto) <= 20000),
  cover text not null default 'leopard', cover_color text not null default 'cherry', elastic text not null default 'burgundy',
  charms jsonb not null default '[]' check (jsonb_typeof(charms) = 'array'),
  archetype text not null default '', theme text not null default 'dollhouse',
  notebooks jsonb not null default '[{"name":"The Agenda","color":"blue"},{"name":"The Blueprint","color":"lilac"},{"name":"The Memoir","color":"pink"}]',
  widgets jsonb not null default '[]', nav_collapsed jsonb not null default '[]',
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'), locale text not null default 'en-US', week_starts_on smallint not null default 1 check (week_starts_on between 0 and 6),
  hour12 boolean not null default true, day_starts_at smallint not null default 7 check (day_starts_at between 0 and 23),
  reminders_on boolean not null default true, browser_notifications boolean not null default false, default_reminder smallint not null default 10,
  focus_minutes smallint not null default 25 check (focus_minutes between 1 and 180), short_break smallint not null default 5 check (short_break between 1 and 60), long_break smallint not null default 15 check (long_break between 1 and 90), long_every smallint not null default 4 check (long_every between 2 and 10),
  companion text not null default '', companion_name text not null default '', companion_breaks boolean not null default false,
  show_quest_ideas boolean not null default true, onboarded_at timestamptz, unique (user_id)
);

create table public.categories (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  kind text not null check (kind in ('task','income','expense','goal','idea','audit','evidence','memory','experience')),
  name text not null check (char_length(name) between 1 and 60), color text not null default 'pink', sort double precision not null default 0, archived boolean not null default false,
  unique (user_id, kind, name)
);

create table public.media (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  path text not null unique, mime text not null default 'image/webp', bytes integer not null default 0 check (bytes between 0 and 5242880), width integer not null default 0, height integer not null default 0, alt text not null default ''
);

create table public.projects (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120), description text not null default '', notes text not null default '', color text not null default 'lilac',
  deadline date, status text not null default 'active' check (status in ('active','archived')), sort double precision not null default 0
);

create table public.goals (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  title text not null check (char_length(title) between 1 and 200), description text not null default '', why text not null default '', category_id uuid,
  kind text not null default 'goal' check (kind in ('goal','monthly','bucket')), target_date date,
  progress_mode text not null default 'manual' check (progress_mode in ('manual','milestones')), manual_progress smallint not null default 0 check (manual_progress between 0 and 100),
  status text not null default 'active' check (status in ('active','paused','done')), completed_on date, sort double precision not null default 0
);

create table public.task_series (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  title text not null check (char_length(title) between 1 and 300), description text not null default '', category_id uuid, project_id uuid, color text not null default '', priority smallint not null default 0 check (priority between 0 and 3), due_time time,
  unit text not null check (unit in ('day','week','month')), every smallint not null default 1 check (every between 1 and 99), weekdays smallint[] not null default '{}', starts_on date not null, ends_on date, check (ends_on is null or ends_on >= starts_on)
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  title text not null check (char_length(title) between 1 and 300), description text not null default '', category_id uuid, color text not null default '', priority smallint not null default 0 check (priority between 0 and 3),
  due_date date, due_time time, status text not null default 'todo' check (status in ('todo','doing','done')), completed_at timestamptz, sort double precision not null default 0,
  project_id uuid, goal_id uuid, series_id uuid, occurrence_date date, skipped boolean not null default false,
  unique (series_id, occurrence_date), check ((series_id is null) = (occurrence_date is null)), check ((status = 'done') = (completed_at is not null))
);

create table public.daily_priorities (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  day date not null, slot smallint not null check (slot between 1 and 3), task_id uuid not null, unique (user_id, day, slot), unique (user_id, day, task_id));

create table public.time_blocks (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  title text not null check (char_length(title) between 1 and 200), day date not null, start_min smallint not null check (start_min between 0 and 1439), end_min smallint not null check (end_min between 1 and 1440), color text not null default 'blue', task_id uuid, check (end_min > start_min)
);

create table public.events (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  title text not null check (char_length(title) between 1 and 200), description text not null default '', location text not null default '', kind text not null default 'event' check (kind in ('event','appointment','important','birthday')),
  color text not null default 'blue', all_day boolean not null default false, starts_on date not null, start_time time, ends_on date not null, end_time time, yearly boolean not null default false, countdown boolean not null default false,
  check (ends_on >= starts_on), check (all_day or start_time is not null)
);

create table public.reminders (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  task_id uuid, series_id uuid, event_id uuid, minutes_before integer not null default 10 check (minutes_before between 0 and 43200), dismissed_for date, notified_for date, check (num_nonnulls(task_id, series_id, event_id) = 1));

create table public.habits (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 100), icon text not null default 'heart', color text not null default 'green', weekdays smallint[] not null default '{0,1,2,3,4,5,6}' check (cardinality(weekdays) between 1 and 7), starts_on date not null default current_date,
  status text not null default 'active' check (status in ('active','paused','archived')), sort double precision not null default 0
);

create table public.habit_logs (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  habit_id uuid not null, day date not null, unique (habit_id, day));

create table public.habit_pauses (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  habit_id uuid not null, from_day date not null, to_day date);

create table public.routine_items (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  routine text not null check (routine in ('morning','evening','selfcare')), title text not null check (char_length(title) between 1 and 160), sort double precision not null default 0, archived boolean not null default false);

create table public.routine_logs (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  item_id uuid not null, day date not null, unique (item_id, day));

create table public.weekly_reviews (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  week_start date not null, answers jsonb not null default '{}', intention text not null default '', step smallint not null default 0, completed_at timestamptz, unique (user_id, week_start));

create table public.focus_sessions (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  kind text not null default 'focus' check (kind in ('focus','short','long')), day date not null, started_at timestamptz not null, seconds integer not null check (seconds between 0 and 86400), planned_seconds integer not null, task_id uuid);

create table public.sticky_notes (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  body text not null default '' check (char_length(body) <= 2000), color text not null default 'yellow', sort double precision not null default 0);

create table public.ideas (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  title text not null check (char_length(title) between 1 and 500), body text not null default '', category_id uuid, status text not null default 'inbox' check (status in ('inbox','idea','converted')), task_id uuid, project_id uuid
);

create table public.learning (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  title text not null check (char_length(title) between 1 and 200), notes text not null default '', color text not null default 'lilac', status text not null default 'learning' check (status in ('wish','learning','done')), progress_mode text not null default 'manual' check (progress_mode in ('manual','milestones')), manual_progress smallint not null default 0 check (manual_progress between 0 and 100), completed_on date);

create table public.learning_resources (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  learning_id uuid not null, title text not null check (char_length(title) between 1 and 300), url text not null default '' check (url = '' or url ~* '^https?://'), done boolean not null default false);

create table public.milestones (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  goal_id uuid, learning_id uuid, title text not null check (char_length(title) between 1 and 300), done boolean not null default false, sort double precision not null default 0, check (num_nonnulls(goal_id, learning_id) = 1));

create table public.boards (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  title text not null default 'My vision' check (char_length(title) <= 120), background text not null default 'milk', sort double precision not null default 0);

create table public.board_items (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  board_id uuid not null, kind text not null check (kind in ('image','text','quote','sticker')), x double precision not null default 10, y double precision not null default 10, w double precision not null default 20 check (w > 0), h double precision not null default 20 check (h > 0), rotation double precision not null default 0, z integer not null default 0, content text not null default '' check (char_length(content) <= 2000), color text not null default '', media_id uuid);

create table public.audits (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  month date not null check (extract(day from month) = 1), reflection text not null default '', actions text not null default '', unique (user_id, month));

create table public.audit_scores (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  audit_id uuid not null, label text not null, score smallint not null check (score between 1 and 10), sort double precision not null default 0, unique (audit_id, label));

create table public.transactions (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  kind text not null check (kind in ('income','expense')), amount bigint not null check (amount > 0), day date not null, category_id uuid, label text not null default '', method text not null default '', notes text not null default '');

create table public.budgets (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  month date not null check (extract(day from month) = 1), category_id uuid, amount bigint not null check (amount >= 0), unique nulls not distinct (user_id, month, category_id));

create table public.savings_goals (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120), target bigint not null check (target > 0), target_date date, color text not null default 'green');

create table public.savings_entries (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  savings_id uuid not null, amount bigint not null check (amount <> 0), day date not null, note text not null default '');

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120), amount bigint not null check (amount >= 0), cycle text not null default 'monthly' check (cycle in ('weekly','monthly','quarterly','yearly')), anchor date not null, status text not null default 'active' check (status in ('active','cancelled')), color text not null default 'lilac');

create table public.bills (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120), amount bigint not null check (amount >= 0), due_on date not null, paid_on date, transaction_id uuid);

create table public.wishlist (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 200), price bigint check (price >= 0), url text not null default '' check (url = '' or url ~* '^https?://'), priority smallint not null default 1 check (priority between 1 and 3), notes text not null default '', bought_on date);

create table public.no_buy (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  title text not null check (char_length(title) between 1 and 120), rules text not null default '', starts_on date not null, ends_on date not null, archived boolean not null default false, check (ends_on >= starts_on));

create table public.no_buy_logs (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  no_buy_id uuid not null, day date not null, kept boolean not null, note text not null default '', unique (no_buy_id, day));

create table public.finance_reflections (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  month date not null, answers jsonb not null default '{}', unique (user_id, month));

create table public.evidence (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  title text not null check (char_length(title) between 1 and 200), body text not null default '', day date not null, category_id uuid, media_id uuid);

create table public.journal_entries (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  title text not null default '' check (char_length(title) <= 200), body text not null default '' check (char_length(body) <= 200000), day date not null, kind text not null default 'free' check (kind in ('free','prompt','gratitude','monthly','learning','idea','affirmation')), prompt text not null default '');

create table public.letters (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  title text not null default '' check (char_length(title) <= 200), body text not null default '' check (char_length(body) <= 100000), kind text not null default 'future' check (kind in ('future','monthly')), written_on date not null, opens_on date not null, sealed_at timestamptz, opened_at timestamptz, seal text not null default 'heart', check (opens_on >= written_on));

create table public.wellbeing_days (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  day date not null, mood smallint check (mood between 1 and 5), energy smallint check (energy between 1 and 5), sleep_minutes smallint check (sleep_minutes between 0 and 1440), sleep_quality smallint check (sleep_quality between 1 and 5), movement_minutes smallint check (movement_minutes between 0 and 1440), movement_kind text not null default '', screen_minutes smallint check (screen_minutes between 0 and 1440), note text not null default '', unique (user_id, day));

create table public.weekly_checkins (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  week_start date not null, answers jsonb not null default '{}', unique (user_id, week_start));

create table public.quotes (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  body text not null check (char_length(body) between 1 and 2000), author text not null default '', kind text not null default 'quote' check (kind in ('quote','affirmation')), favourite boolean not null default false);

create table public.books (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  title text not null check (char_length(title) between 1 and 300), author text not null default '', status text not null default 'want' check (status in ('want','reading','done')), pages integer check (pages > 0), current_page integer not null default 0 check (current_page >= 0), rating smallint check (rating between 1 and 5), review text not null default '', media_id uuid, color text not null default 'pink', recommend boolean not null default false, finished_on date);

create table public.reading_challenges (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  year smallint not null, target smallint not null check (target between 1 and 1000), unique (user_id, year));

create table public.watchlist (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  title text not null check (char_length(title) between 1 and 300), kind text not null default 'film' check (kind in ('film','series')), status text not null default 'want' check (status in ('want','watching','watched')), rating smallint check (rating between 1 and 5), notes text not null default '', media_id uuid, watched_on date, color text not null default 'lilac');

create table public.songs (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  month date not null, title text not null check (char_length(title) between 1 and 200), artist text not null default '', url text not null default '' check (url = '' or url ~* '^https?://'), note text not null default '', unique (user_id, month));

create table public.experiences (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  title text not null check (char_length(title) between 1 and 200), description text not null default '', category_id uuid, place text not null default '', planned_on date, done_on date, reflection text not null default '', media_id uuid);

create table public.memories (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  caption text not null check (char_length(caption) between 1 and 300), day date not null, location text not null default '', category_id uuid, reflection text not null default '');

create table public.quests (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  title text not null check (char_length(title) between 1 and 300), suggestion text not null default '', status text not null default 'active' check (status in ('active','done','dismissed')), scheduled_on date, done_on date, reflection text not null default '', memory_id uuid);

create table public.media_links (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  media_id uuid not null, journal_entry_id uuid, memory_id uuid, sort double precision not null default 0, check (num_nonnulls(journal_entry_id, memory_id) = 1));

create table public.sticker_placements (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  surface text not null, sticker text not null, x double precision not null, y double precision not null, rotation double precision not null default 0, scale double precision not null default 1 check (scale between .2 and 4));

-- ---------------------------------------------------------------- shared columns, RLS, triggers
create function public.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$ begin new.updated_at = now(); return new; end $$;
do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I add constraint %I unique (user_id, id)', t, t || '_owner_key');
    execute format('create trigger touch before update on public.%I for each row execute function public.touch_updated_at()', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "read own" on public.%I for select to authenticated using ((select auth.uid()) = user_id)', t);
    execute format('create policy "add own" on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)', t);
    execute format('create policy "edit own" on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
    execute format('create policy "delete own" on public.%I for delete to authenticated using ((select auth.uid()) = user_id)', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

-- ---------------------------------------------------------------- links
-- Composite keys: a record can only ever point at another record with the same owner.
alter table public.tasks add constraint tasks_category_id_fkey foreign key (user_id, category_id) references public.categories (user_id, id) on delete set null (category_id);
create index tasks_category_id_idx on public.tasks (category_id);
alter table public.tasks add constraint tasks_project_id_fkey foreign key (user_id, project_id) references public.projects (user_id, id) on delete cascade;
create index tasks_project_id_idx on public.tasks (project_id);
alter table public.tasks add constraint tasks_goal_id_fkey foreign key (user_id, goal_id) references public.goals (user_id, id) on delete set null (goal_id);
create index tasks_goal_id_idx on public.tasks (goal_id);
alter table public.tasks add constraint tasks_series_id_fkey foreign key (user_id, series_id) references public.task_series (user_id, id) on delete cascade;
create index tasks_series_id_idx on public.tasks (series_id);
alter table public.task_series add constraint task_series_category_id_fkey foreign key (user_id, category_id) references public.categories (user_id, id) on delete set null (category_id);
create index task_series_category_id_idx on public.task_series (category_id);
alter table public.task_series add constraint task_series_project_id_fkey foreign key (user_id, project_id) references public.projects (user_id, id) on delete cascade;
create index task_series_project_id_idx on public.task_series (project_id);
alter table public.goals add constraint goals_category_id_fkey foreign key (user_id, category_id) references public.categories (user_id, id) on delete set null (category_id);
create index goals_category_id_idx on public.goals (category_id);
alter table public.ideas add constraint ideas_category_id_fkey foreign key (user_id, category_id) references public.categories (user_id, id) on delete set null (category_id);
create index ideas_category_id_idx on public.ideas (category_id);
alter table public.ideas add constraint ideas_task_id_fkey foreign key (user_id, task_id) references public.tasks (user_id, id) on delete set null (task_id);
create index ideas_task_id_idx on public.ideas (task_id);
alter table public.ideas add constraint ideas_project_id_fkey foreign key (user_id, project_id) references public.projects (user_id, id) on delete set null (project_id);
create index ideas_project_id_idx on public.ideas (project_id);
alter table public.daily_priorities add constraint daily_priorities_task_id_fkey foreign key (user_id, task_id) references public.tasks (user_id, id) on delete cascade;
create index daily_priorities_task_id_idx on public.daily_priorities (task_id);
alter table public.time_blocks add constraint time_blocks_task_id_fkey foreign key (user_id, task_id) references public.tasks (user_id, id) on delete set null (task_id);
create index time_blocks_task_id_idx on public.time_blocks (task_id);
alter table public.focus_sessions add constraint focus_sessions_task_id_fkey foreign key (user_id, task_id) references public.tasks (user_id, id) on delete set null (task_id);
create index focus_sessions_task_id_idx on public.focus_sessions (task_id);
alter table public.reminders add constraint reminders_task_id_fkey foreign key (user_id, task_id) references public.tasks (user_id, id) on delete cascade;
create index reminders_task_id_idx on public.reminders (task_id);
alter table public.reminders add constraint reminders_series_id_fkey foreign key (user_id, series_id) references public.task_series (user_id, id) on delete cascade;
create index reminders_series_id_idx on public.reminders (series_id);
alter table public.reminders add constraint reminders_event_id_fkey foreign key (user_id, event_id) references public.events (user_id, id) on delete cascade;
create index reminders_event_id_idx on public.reminders (event_id);
alter table public.habit_logs add constraint habit_logs_habit_id_fkey foreign key (user_id, habit_id) references public.habits (user_id, id) on delete cascade;
create index habit_logs_habit_id_idx on public.habit_logs (habit_id);
alter table public.habit_pauses add constraint habit_pauses_habit_id_fkey foreign key (user_id, habit_id) references public.habits (user_id, id) on delete cascade;
create index habit_pauses_habit_id_idx on public.habit_pauses (habit_id);
alter table public.routine_logs add constraint routine_logs_item_id_fkey foreign key (user_id, item_id) references public.routine_items (user_id, id) on delete cascade;
create index routine_logs_item_id_idx on public.routine_logs (item_id);
alter table public.learning_resources add constraint learning_resources_learning_id_fkey foreign key (user_id, learning_id) references public.learning (user_id, id) on delete cascade;
create index learning_resources_learning_id_idx on public.learning_resources (learning_id);
alter table public.milestones add constraint milestones_goal_id_fkey foreign key (user_id, goal_id) references public.goals (user_id, id) on delete cascade;
create index milestones_goal_id_idx on public.milestones (goal_id);
alter table public.milestones add constraint milestones_learning_id_fkey foreign key (user_id, learning_id) references public.learning (user_id, id) on delete cascade;
create index milestones_learning_id_idx on public.milestones (learning_id);
alter table public.board_items add constraint board_items_board_id_fkey foreign key (user_id, board_id) references public.boards (user_id, id) on delete cascade;
create index board_items_board_id_idx on public.board_items (board_id);
alter table public.board_items add constraint board_items_media_id_fkey foreign key (user_id, media_id) references public.media (user_id, id) on delete cascade;
create index board_items_media_id_idx on public.board_items (media_id);
alter table public.audit_scores add constraint audit_scores_audit_id_fkey foreign key (user_id, audit_id) references public.audits (user_id, id) on delete cascade;
create index audit_scores_audit_id_idx on public.audit_scores (audit_id);
alter table public.transactions add constraint transactions_category_id_fkey foreign key (user_id, category_id) references public.categories (user_id, id) on delete set null (category_id);
create index transactions_category_id_idx on public.transactions (category_id);
alter table public.budgets add constraint budgets_category_id_fkey foreign key (user_id, category_id) references public.categories (user_id, id) on delete cascade;
create index budgets_category_id_idx on public.budgets (category_id);
alter table public.savings_entries add constraint savings_entries_savings_id_fkey foreign key (user_id, savings_id) references public.savings_goals (user_id, id) on delete cascade;
create index savings_entries_savings_id_idx on public.savings_entries (savings_id);
alter table public.bills add constraint bills_transaction_id_fkey foreign key (user_id, transaction_id) references public.transactions (user_id, id) on delete set null (transaction_id);
create index bills_transaction_id_idx on public.bills (transaction_id);
alter table public.no_buy_logs add constraint no_buy_logs_no_buy_id_fkey foreign key (user_id, no_buy_id) references public.no_buy (user_id, id) on delete cascade;
create index no_buy_logs_no_buy_id_idx on public.no_buy_logs (no_buy_id);
alter table public.evidence add constraint evidence_category_id_fkey foreign key (user_id, category_id) references public.categories (user_id, id) on delete set null (category_id);
create index evidence_category_id_idx on public.evidence (category_id);
alter table public.evidence add constraint evidence_media_id_fkey foreign key (user_id, media_id) references public.media (user_id, id) on delete set null (media_id);
create index evidence_media_id_idx on public.evidence (media_id);
alter table public.books add constraint books_media_id_fkey foreign key (user_id, media_id) references public.media (user_id, id) on delete set null (media_id);
create index books_media_id_idx on public.books (media_id);
alter table public.watchlist add constraint watchlist_media_id_fkey foreign key (user_id, media_id) references public.media (user_id, id) on delete set null (media_id);
create index watchlist_media_id_idx on public.watchlist (media_id);
alter table public.experiences add constraint experiences_category_id_fkey foreign key (user_id, category_id) references public.categories (user_id, id) on delete set null (category_id);
create index experiences_category_id_idx on public.experiences (category_id);
alter table public.experiences add constraint experiences_media_id_fkey foreign key (user_id, media_id) references public.media (user_id, id) on delete set null (media_id);
create index experiences_media_id_idx on public.experiences (media_id);
alter table public.memories add constraint memories_category_id_fkey foreign key (user_id, category_id) references public.categories (user_id, id) on delete set null (category_id);
create index memories_category_id_idx on public.memories (category_id);
alter table public.quests add constraint quests_memory_id_fkey foreign key (user_id, memory_id) references public.memories (user_id, id) on delete set null (memory_id);
create index quests_memory_id_idx on public.quests (memory_id);
alter table public.media_links add constraint media_links_media_id_fkey foreign key (user_id, media_id) references public.media (user_id, id) on delete cascade;
create index media_links_media_id_idx on public.media_links (media_id);
alter table public.media_links add constraint media_links_journal_entry_id_fkey foreign key (user_id, journal_entry_id) references public.journal_entries (user_id, id) on delete cascade;
create index media_links_journal_entry_id_idx on public.media_links (journal_entry_id);
alter table public.media_links add constraint media_links_memory_id_fkey foreign key (user_id, memory_id) references public.memories (user_id, id) on delete cascade;
create index media_links_memory_id_idx on public.media_links (memory_id);

-- Date lookups. (user_id, id) and the unique constraints already serve owner scans.
create index tasks_owner_due_date_idx on public.tasks (user_id, due_date);
create index time_blocks_owner_day_idx on public.time_blocks (user_id, day);
create index events_owner_starts_on_idx on public.events (user_id, starts_on);
create index transactions_owner_day_idx on public.transactions (user_id, day);
create index journal_entries_owner_day_idx on public.journal_entries (user_id, day);
create index focus_sessions_owner_day_idx on public.focus_sessions (user_id, day);
create index memories_owner_day_idx on public.memories (user_id, day);
create index bills_owner_due_on_idx on public.bills (user_id, due_on);

-- ---------------------------------------------------------------- account
create function public.delete_my_account() returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- ---------------------------------------------------------------- private photographs: <user id>/<file>
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', false, 5242880, array['image/webp','image/jpeg','image/png'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
create policy "media read own" on storage.objects for select to authenticated using (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "media add own" on storage.objects for insert to authenticated with check (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "media edit own" on storage.objects for update to authenticated using (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text) with check (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "media delete own" on storage.objects for delete to authenticated using (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text);
