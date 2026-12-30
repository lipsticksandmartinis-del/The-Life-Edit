-- Run this one AFTER the new version of the app is live: the version before it could still add photos and delete an account without asking for a password.
-- To undo it (for example after going back to the old version), run supabase/rollback/reopen_uploads.sql.

-- ---------------------------------------------------------------- no new photos
-- Photos already here can still be seen, exported and deleted by their owner. The bucket and every file stay as they are.
drop policy if exists "media add own" on storage.objects;
drop policy if exists "media edit own" on storage.objects;
revoke insert, update on public.media from authenticated;

-- ---------------------------------------------------------------- closing an account needs a fresh sign-in
create or replace function public.delete_my_account() returns void language plpgsql security definer set search_path = '' as $$
declare last_sign_in bigint;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  -- `amr` says when the person last proved who they are. Refreshing a session does not move it.
  select max((x ->> 'timestamp')::bigint) into last_sign_in from jsonb_array_elements(coalesce(auth.jwt() -> 'amr', '[]'::jsonb)) x;
  if last_sign_in is null or last_sign_in < extract(epoch from now()) - 600 then raise exception 'Confirm your password first.' using errcode = 'PT403'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
