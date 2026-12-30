# The Life Edit

A customizable digital life planner. You dress a photoreal leather journal, then open it into a dense pastel workspace for plans, projects, money, wellbeing, culture and memories. Launch edition 2027; every date feature works for any year.

The name is a placeholder. Change it once in `src/config/brand.ts` (and the `<title>` in `index.html`).

## Stack
React, TypeScript, Vite, Supabase (Auth, Postgres, Storage), TanStack Query, Motion, dnd-kit, date-fns. Styling is plain CSS with theme variables.

## Run it

```bash
npm install
```

**Without any setup (Preview mode).** With no `.env.local`, the app runs without accounts and keeps everything in this browser only. A banner says so.

```bash
npm run dev
```

**With accounts, locally.** Needs Docker.

```bash
npx supabase start
```

Copy `.env.example` to `.env.local` and fill in the URL and anon key that command prints. For the tests and demo account, also add `SUPABASE_SERVICE_ROLE_KEY` (local key only; it has no `VITE_` prefix, so it never reaches the browser). Local emails arrive at http://127.0.0.1:54324.

**Demo account** (a populated year for one fictional person):

```bash
DEMO_EMAIL=demo@example.com DEMO_PASSWORD=demo-planner-2027 npm run seed:demo
```

It refuses to touch an account that already has a planner.

## Test

| Command | What it covers |
|---|---|
| `npm run typecheck` | Types |
| `npm test` | Dates, recurrence, streaks, money, layout, Wrapped |
| `npm run test:rls` | Two real accounts against every table, foreign key, file and the deletion function |
| `npm run test:e2e` | Browser suites: auth, planner, blueprint, memoir, settings |
| `npm run test:preview` | The self-contained preview file in a sandboxed frame. Run `npm run build:preview` first; needs no server or database |

The last two need local Supabase. End-to-end also needs `npm run dev` running, a Playwright Chromium, and the demo account for the accessibility scan. They refuse to run against a remote project. To test the production build with its real security headers: `npm run build`, `npm run serve:dist`, then `BASE_URL=http://127.0.0.1:4173 npm run test:e2e`.

## Where things live

| Path | Contents |
|---|---|
| `src/config` | Name, themes, covers, charms, archetypes, prompts, navigation, widgets. Edit these to customise |
| `src/styles/tokens.css` | The six themes |
| `src/data` | Types, Supabase and Preview backends, one optimistic data layer (`db.ts`) |
| `src/lib` | Pure logic: recurrence, streaks, money, Wrapped, export |
| `src/journal` | The layered journal, pickers, onboarding |
| `src/pages`, `src/shell`, `src/ui` | Pages, frame, components |
| `supabase/migrations` | Schema, row level security, private storage |
| `tools/journal-render` | Blender source for the journal and charm art |

**Change an archetype:** edit `src/config/archetypes.ts`; keep the `id`. **Add a theme:** add a block to `tokens.css` and an entry in `config/themes.ts`. **Change the schema:** add a migration, then `npm run gen`.

## Swap the pictures
- **Archetype pictures:** none are included, so all 15 archetypes show their pixel emblem. To use pictures, add square WebP files to `src/assets/characters`, named after the archetype's `id` in `src/config/archetypes.ts` (`strategist.webp`). Use only art you have the rights to. Earlier commits contain film and TV stills, so keep this repository private.
- **Wallpapers:** `src/assets/wallpapers`, listed in `src/config/backgrounds.ts`.
- **Charms:** `public/journal/charm-<id>.webp`, 300 by 417 px with the hook at the top centre, listed in `src/config/journal.ts`. The two leather stars carry maker's marks, so check those rights too.

## How data behaves
- Each fact is stored once. Completing a task on Today updates its project, goal links, progress ring and Wrapped.
- Changes show at once, roll back if the server refuses, and offer a retry.
- Journal text is written to the device on every keystroke and cleared when the server confirms it.
- Money is stored as whole thousandths, never floating point. Changing currency relabels amounts; it does not convert them.
- New photos cannot be added; the database and storage refuse them too. Photos from V1 stay in a private bucket and can be seen, exported and deleted.
- Changes made without a connection wait on the device and are sent later. Two versions of a journal entry are never merged or overwritten silently.

## Known limits
- Reminders and break nudges work only while the planner is open in a tab. There is no server push or email.
- A sealed letter is hidden by the app, not encrypted. Its owner could still read it through a data export.
- Text other than the journal is last-write-wins if two devices edit the same record at once.
- Changes made on another device appear on refocus or within about a minute, not instantly.

Deployment: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). Email, backups, rollback: [docs/OPERATIONS.md](docs/OPERATIONS.md). Plan: [BUILD-PLAN.md](BUILD-PLAN.md). Status: [PROGRESS.md](PROGRESS.md).
