# Deployment

Nothing here has been run against a live project yet. Steps 1 to 4 need your own accounts.

## 1. Supabase
1. Create a project at supabase.com and note its reference id.
2. Apply the schema. This creates the tables, security policies and the private `media` bucket:

```bash
npx supabase login
```
```bash
npx supabase link --project-ref YOUR_REF
```
```bash
npx supabase db push
```

Do **not** run `supabase config push`: `supabase/config.jsonc` holds local addresses.

3. In Authentication, URL Configuration: set Site URL to your domain, and add `https://YOUR_DOMAIN/**` to Redirect URLs. Confirmation and reset links fail without this.
4. In Authentication, Email: keep confirmations on and set the minimum password length to 8. Turn on leaked-password protection if your plan has it.
5. Set up custom SMTP. The built-in sender is heavily rate limited and meant for testing.
6. In Storage, confirm `media` is **not** public.

## 2. Vercel
1. Import the repository. `vercel.json` already sets the build, page routing and security headers.
2. Add two environment variables: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (from Supabase, Settings, API). Never add the service-role key.
3. Deploy. If the variables are missing, the site runs in Preview mode with a banner, so check for that.

Vite reads these at build time: redeploy after changing them.

## 3. Custom domain
Add it in Vercel, Domains and follow the DNS instructions. Then update Site URL and Redirect URLs in Supabase. If you use a custom Supabase domain, also add it to `img-src` and `connect-src` in `vercel.json`.

## 4. Check the live site
- [ ] Sign up with a real address; the link lands on your journal
- [ ] Reset a password
- [ ] Refresh on `/blueprint/money` (no 404)
- [ ] Add a photo, reload, see it
- [ ] Make a second account; it sees nothing from the first
- [ ] Export, then delete the second account

## 5. Afterwards
- Backups: automatic backups depend on your Supabase plan. Photos are not part of database backups.
- Schema changes: add a new file in `supabase/migrations`, test locally, then `npx supabase db push`.
- **Before any public deploy, replace the character portraits** in `src/assets/characters` with authorised art (see README, Swap the pictures).
- Before inviting the public, add a privacy policy and terms. The app stores journal, wellbeing and money records.
