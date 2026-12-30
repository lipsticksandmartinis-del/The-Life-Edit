-- Undoes 20270110000000_close_uploads.sql. Only needed if the site goes back to a version with photo uploads.
create policy "media add own" on storage.objects for insert to authenticated with check (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "media edit own" on storage.objects for update to authenticated using (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text) with check (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text);
grant insert, update on public.media to authenticated;
create or replace function public.delete_my_account() returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from auth.users where id = auth.uid();
end $$;
