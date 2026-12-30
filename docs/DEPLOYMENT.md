# Deployment

Progress: the database and sign-in settings (step 1, parts 2 and 4) are done on the live project. The rest is still to do.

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

## 2. Hosting: Cloudflare Workers
Static files only, on the free plan. `wrangler.jsonc` sets the page routing and `public/_headers` the security headers.
1. In Cloudflare, Workers & Pages, Create application, GitHub: choose this repository. The project name must be `the-life-edit`, matching `wrangler.jsonc`.
2. Build command `npm run build`; deploy command `npx wrangler deploy`.
3. Add two **build** variables: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (the publishable key). Never add the secret or service-role key.
4. Deploy. If the variables are missing, the site runs in Preview mode with a banner, so check for that.

Vite reads these at build time: redeploy after changing them. Free Cloudflare sites must not collect card details; use a hosted checkout if you ever take payments.

## 3. Custom domain
Add the domain to Cloudflare (it must use Cloudflare's nameservers), then add it to the Worker under Settings, Domains & Routes. Then update Site URL and Redirect URLs in Supabase. If you use a custom Supabase domain, also add it to `img-src` and `connect-src` in `public/_headers`.

## 4. Check the live site
- [ ] Sign up with a real address; the link lands on your journal
- [ ] Reset a password
- [ ] Refresh on `/blueprint/money` (no 404)
- [ ] Write a journal entry, reload, see it
- [ ] Make a second account; it sees nothing from the first
- [ ] Export, then delete the second account

## 5. Afterwards
- Backups, restore, email, domain, CAPTCHA and rollback: [OPERATIONS.md](OPERATIONS.md).
- Schema changes: add a new file in `supabase/migrations`, test locally, then `npx supabase db push`.
- Character portraits are optional. Add only art you have the rights to (see README, Swap the pictures).
- Before inviting the public, review the draft privacy policy and terms at `/privacy` and `/terms`.

## 6. Releasing V2
Run these in the Supabase SQL Editor **before** the new version goes live, in order. They only add things; nothing existing changes.
1. `supabase/migrations/20270103000000_premium_waitlist.sql`
2. `supabase/migrations/20270104000000_rituals.sql`
3. `supabase/migrations/20270105000000_studio_and_chapters.sql`
4. `supabase/migrations/20270106000000_collection.sql`
5. `supabase/migrations/20270107000000_premium_interest.sql`
6. `supabase/migrations/20270108000000_companion.sql`
7. `supabase/migrations/20270109000000_refinements.sql`

**After** V2 is live and checked, run the script that closes photo uploads:

8. `supabase/migrations/20270110000000_close_uploads.sql`

Not before: V1 deletes accounts and adds photos in ways this script refuses. It deletes nothing.

### Release checklist
- [ ] Privacy policy and terms read, details filled in and `approved: true` in `src/legal/config.ts`
- [ ] Email works for a stranger's address ([Operations, 2](OPERATIONS.md))
- [ ] A backup made today, and one restore rehearsed
- [ ] The Tests workflow is green on `v2`
- [ ] Scripts 1 to 7 run
- [ ] `v2` merged into `main`; Cloudflare says deployed
- [ ] The list in section 4, on the live site, with a new account and with an old one
- [ ] Script 8 run; an old photo still opens, and export and account deletion work
- [ ] CAPTCHA switched on in Supabase, then one log in
- [ ] Write down which Cloudflare deployment to roll back to

Going back: [Operations, 7](OPERATIONS.md).

**Reading the waitlist:** Supabase, Table Editor, `premium_waitlist`, Export, CSV. Each row has the email, the date joined (`created_at`) and what they are most excited about (`interest`). It holds personal data: keep downloads private and use them only to announce Premium.

**Which Premium features people want:** Supabase, Table Editor, `premium_summary`. It lists how many people are on the waitlist, what they are most excited about, which Premium buttons are pressed and from where, which planned features are opened, and where people joined from. `total` counts presses, `people` counts different accounts. It holds no names and no planner content. The privacy policy says so.

**A new Monthly Edit:** add an entry to `src/config/monthly.ts` with its month. It appears by itself when that month begins.
