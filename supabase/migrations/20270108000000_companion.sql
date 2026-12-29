-- The companion: what it wears, what it may talk about, and whether it is resting today. Only adds things.
alter table public.profiles add column buddy jsonb not null default '{}' check (jsonb_typeof(buddy) = 'object' and pg_column_size(buddy) < 1000);
