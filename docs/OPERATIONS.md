# Running The Life Edit

Everything here is for the owner. Nothing has been switched on for you.

## 1. Domain and sign-in addresses
1. Cloudflare, Workers & Pages, `the-life-edit`, Settings, Domains & Routes, **Add, Custom domain**: `lifeedit.yourlnm.com`. Cloudflare makes the DNS record and certificate. Your main site is not touched.
2. Supabase, Authentication, URL Configuration. **Site URL:** `https://lifeedit.yourlnm.com`. **Redirect URLs:** `https://lifeedit.yourlnm.com/**`, and keep `https://the-life-edit.lipsticksandmartinis.workers.dev/**` until everyone has moved.

People who used the old address log in once more at the new one. Ask them to do it with a connection, so that writing kept only in the old address's browser storage is sent first.

## 2. Email with Resend
Supabase's own sender only writes to your team, about twice an hour. Strangers cannot sign up until this is done.
1. resend.com: make an account, then Domains, Add domain: `mail.yourlnm.com`. A subdomain keeps this separate from your Zoho mailbox.
2. Resend shows three or four DNS records. Add each one in Cloudflare, `yourlnm.com`, DNS, exactly as shown, with the proxy **off** (grey cloud). All of them belong under `mail.yourlnm.com`. Do not change the existing Zoho MX records or the main SPF record.
3. Wait for **Verified** in Resend. Then API Keys, Create, permission **Sending access**, limited to this domain. Copy it once.
4. Supabase, Authentication, Emails, SMTP Settings, turn on custom SMTP. Sender: `hello@mail.yourlnm.com`, name `The Life Edit`. Host `smtp.resend.com`, port `465`, username `resend`, password: the API key. The key goes nowhere else.
5. Supabase, Authentication, Rate Limits: raise emails per hour from 30 to 100. Resend's free plan stops at 100 a day and 3,000 a month.
6. Check: sign up with an address you have never used, press the link, then try "Forgot your password?".

## 3. Robot check (Cloudflare Turnstile, free)
**The order matters.** Turning it on in Supabase before the new version is live locks everybody out.
1. Cloudflare, Turnstile, Add widget. Hostnames: `lifeedit.yourlnm.com` and the workers.dev address. Mode: Managed.
2. Cloudflare, Worker, Settings, Build, Variables: add `VITE_TURNSTILE_SITE_KEY` with the **site** key. Deploy V2.
3. Only then: Supabase, Authentication, Attack Protection, turn on CAPTCHA, choose Turnstile, paste the **secret** key.
4. Log in and out to check. If it fails, turn it off in Supabase; that takes effect at once.

## 4. Other sign-in settings in Supabase
Minimum password length 8 or more. Confirm email on. Secure email change on (both inboxes confirm). Secure password change on. Leaked-password protection on, if your plan has it.

## 5. Backups
`scripts/backup.mjs` makes one encrypted file with every account, record and photo. `.github/workflows/backup.yml` runs it daily and keeps each file for 90 days. It can only run on a schedule once it is on `main`.

GitHub, repository, Settings, Secrets and variables, Actions, add four secrets:

| Secret | Where from |
|---|---|
| `SUPABASE_DB_URL` | Supabase, Connect, **Session pooler** address, with the database password filled in |
| `SUPABASE_URL` | Supabase, Settings, API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase, Settings, API Keys, the secret key |
| `BACKUP_PASSPHRASE` | Make up at least 16 characters. Keep it in a password manager: without it no backup can be opened |

Then Actions, Backup, Run workflow. A green tick and a downloadable file mean it works. The secret key and database address can read everything, so they belong only in those boxes.

On Supabase Pro there are also daily database backups for 7 days. Those hold no photo files, so keep this one too.

### Restoring
Never restore over the live project. Use a new, empty one.
1. Make a new Supabase project. Run every file in `supabase/migrations` in order.
2. Download and unzip the backup from Actions. With the four values above set for the **new** project, and `psql` 17 installed:

```bash
node scripts/restore.mjs life-edit-DATE.backup
```

3. It must say "Every table matches the backup". It is all or nothing and refuses a project that has accounts. If people were writing while the backup ran, a count can differ by a row or two.
4. Repeat sections 1 to 4 for the new project. Point `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Cloudflare at it and deploy. People keep their passwords and log in again.

Rehearse this once before launch, and twice a year.

## 6. Leftover photo files
Lists files whose account is gone; `--delete` removes them. Look at the number first.

```bash
node scripts/cleanup-files.mjs
```

## 7. If something goes wrong
| Problem | Do this |
|---|---|
| New version is broken | Cloudflare, Worker, Deployments, the previous version, **Rollback**. Then run `supabase/rollback/reopen_uploads.sql` in the SQL Editor if `20270110000000_close_uploads.sql` had been run. V1 works with the V2 database; leave the other scripts in place |
| CAPTCHA was on | Turn it off in Supabase **before** rolling back: V1 has no robot check |
| Nobody can log in | Supabase status page; then turn CAPTCHA off; then check Site URL |
| Emails do not arrive | Resend, Logs. Over 100 in a day means the free limit |
| Records damaged | Stop, do not delete anything, make a backup now, then restore the last good one into a new project |
| A key leaked | Make a new one where it came from, replace it, delete the old one |

After a rollback, records made in V2 stay safely in the database. V1 does not show the parts it does not know, such as the Inspiration Archive.
