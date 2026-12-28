-- The chosen wallpaper. Empty follows the theme, so existing planners look exactly as they did. Row level security on profiles already covers it.
alter table public.profiles add column background text not null default '' check (char_length(background) <= 40);
