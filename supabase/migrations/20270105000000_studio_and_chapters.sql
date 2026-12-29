-- Focus Studio choices (drink and sound levels), and My Life in Chapters. Only adds things; existing rows are untouched.
alter table public.profiles add column studio jsonb not null default '{}' check (jsonb_typeof(studio) = 'object' and pg_column_size(studio) < 4000);

create table public.chapters (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  title text not null check (char_length(title) between 1 and 120), note text not null default '' check (char_length(note) <= 5000), color text not null default 'lilac',
  starts_on date not null default current_date, ends_on date, media_id uuid, check (ends_on is null or ends_on >= starts_on));
-- One row per thing kept in a chapter. It points at the original, so nothing is copied, and removing it from the chapter leaves the original alone.
create table public.chapter_items (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  chapter_id uuid not null, journal_entry_id uuid, memory_id uuid, quest_id uuid, milestone_id uuid, media_id uuid, day date not null default current_date,
  check (num_nonnulls(journal_entry_id, memory_id, quest_id, milestone_id, media_id) = 1),
  unique (chapter_id, journal_entry_id), unique (chapter_id, memory_id), unique (chapter_id, quest_id), unique (chapter_id, milestone_id), unique (chapter_id, media_id));
do $$
declare t text;
begin
  foreach t in array array['chapters', 'chapter_items'] loop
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
-- Composite keys: a chapter can only ever hold records with the same owner.
alter table public.chapters add constraint chapters_media_id_fkey foreign key (user_id, media_id) references public.media (user_id, id) on delete set null (media_id);
alter table public.chapter_items add constraint chapter_items_chapter_id_fkey foreign key (user_id, chapter_id) references public.chapters (user_id, id) on delete cascade;
alter table public.chapter_items add constraint chapter_items_journal_entry_id_fkey foreign key (user_id, journal_entry_id) references public.journal_entries (user_id, id) on delete cascade;
alter table public.chapter_items add constraint chapter_items_memory_id_fkey foreign key (user_id, memory_id) references public.memories (user_id, id) on delete cascade;
alter table public.chapter_items add constraint chapter_items_quest_id_fkey foreign key (user_id, quest_id) references public.quests (user_id, id) on delete cascade;
alter table public.chapter_items add constraint chapter_items_milestone_id_fkey foreign key (user_id, milestone_id) references public.milestones (user_id, id) on delete cascade;
alter table public.chapter_items add constraint chapter_items_media_id_fkey foreign key (user_id, media_id) references public.media (user_id, id) on delete cascade;
create index chapters_media_id_idx on public.chapters (media_id);
create index chapter_items_journal_entry_id_idx on public.chapter_items (journal_entry_id);
create index chapter_items_memory_id_idx on public.chapter_items (memory_id);
create index chapter_items_quest_id_idx on public.chapter_items (quest_id);
create index chapter_items_milestone_id_idx on public.chapter_items (milestone_id);
create index chapter_items_media_id_idx on public.chapter_items (media_id);
