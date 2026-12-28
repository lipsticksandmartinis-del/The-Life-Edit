# Build plan: The Life Edit (working title)

The product name lives in one place: `src/config/brand.ts`.

## 1. Product overview and positioning
A customizable digital life planner: the desirability of a luxury leather journal, the organisation of a personal operating system, the personality of a scrapbook. Launch edition is 2027; every date feature works for any year. For students, young professionals, creators and ambitious people who want planning to be enjoyable. It gives reflection, culture and memories the same weight as productivity, and never shames.

**Direction:** Digital Girlhood meets Personal Operating System. The onboarding is tactile and photoreal. The workspace is crisp, pastel, dense and lightly retro. Leather never leaks into the workspace except as the user's own journal thumbnail.

**References:** the five reference images were not in the project directory at build time, so the identity is built from the principles listed in the brief. `PROGRESS.md` tracks this.

## 2. User experience and onboarding journey
1. **Journal shop** `/start/cover`: closed journal, five covers, eight solid leathers.
2. **Charm bar** `/start/charms`: seven elastics, ten charms (A–Z initials), add, remove, reorder.
3. **Make it yours** `/start/you`: name, initials, title, manifestation, written live on the opening page.
4. **Main character arc** `/start/arc`: fifteen inspirations with original archetypes.
5. **Open** `/start/open`: elastic releases, cover turns, page fills the view. Skippable; reduced-motion gets a cross-fade.
6. **Account** `/start/account`: sign up or log in. The draft is kept in local storage *and* sent as sign-up metadata, so verifying the email on another device still lands on the same journal.

Returning users go straight to `/home`.

## 3. Feature inventory
| Notebook | Features |
|---|---|
| Home | Greeting, date, arc, manifestation, top three, to-dos, schedule, mini calendar, upcoming, deadlines, completion ring, habits, goals, mood and energy, countdown, sticky notes, side quest, notebooks, recent journal. All toggled and reordered per user |
| I The Agenda | Today (tasks, recurring, priorities, time blocks), Calendar (day, week, month), Projects (Kanban), Habits, Routines, Focus timer, Brain dump, Sunday reset |
| II The Blueprint | Vision board and manifesto, Goals and bucket list, Learning, Ideas bank, Life audit, Money, Evidence folder |
| III The Memoir | Journal, Letters, Wellbeing, Library, Cinema, Quotes and soundtrack, Experiences, Side quests, Museum of Memories, Wrapped |
| Global | Search, quick add, reminders, themes, stickers, companion, export, account deletion |

## 4. Information architecture
```
/start/:step              onboarding
/login /signup /forgot /reset
/home
/agenda/{today,calendar,projects,projects/:id,habits,routines,focus,dump,reset}
/blueprint/{vision,goals,learning,ideas,audit,money,evidence}
/memoir/{journal,letters,wellbeing,library,cinema,quotes,experiences,quests,museum,wrapped}
/settings
```
Desktop: left sidebar (three collapsible notebooks), top bar (search, date, reminders, quick add, profile), central workspace, right rail (calendar and upcoming) on home, today, projects and habits. Mobile: bottom bar (Home, Today, Add, Journal, Menu), full-height menu sheet, rail content folded into the page.

## 5. Page specifications
Every page has: one title, one primary action, real records only, an actionable empty state, loading skeleton, inline retry on load failure, optimistic edits with rollback and a retry toast.
- **Today:** date stepper; three priority slots pointing at task records; task list with drag, keyboard move, date move; 24-hour timeline, click to create, drag to reschedule, overlaps placed side by side and labelled.
- **Calendar:** one query layer merges events, tasks and occurrences. Nothing is copied into a second table.
- **Projects:** board per project. Cards are `tasks` rows. Percent = done / total.
- **Habits:** week grid and year view; streaks skip rest days and paused days.
- **Focus:** wall-clock based, stored end time, survives navigation, reload and tab sleep.
- **Vision:** free canvas with percent coordinates so it scales to any screen; keyboard nudge and resize.
- **Money:** integer arithmetic only; overview, transactions, budgets, savings, subscriptions, bills, wishlist, no-buy, reflection.
- **Journal:** autosave with a device-side draft until the server confirms.
- **Wrapped:** computed from records for any year; each figure can be hidden before the PNG export.

## 6. Design system
Tokens in `src/styles/tokens.css`. Six purpose pastels, each with a deep partner for marks: pink goals and lifestyle, lilac projects, yellow notes, green habits and completion, blue calendar, peach wellbeing. Records store a colour *key*, never a hex, so a theme change re-colours everything and touches no data.

Themes: Dollhouse, Matcha Club, Sunday Morning, Main Character, Cloud Nine, Monochrome Muse.

Type: Plus Jakarta Sans (interface), Bodoni Moda (display), Caveat (the user's own voice), Pixelify Sans (clocks and counters only).

Surfaces deliberately differ by job: *window* (retro title bar), *notepad* (ruled), *ticket* (perforated), *folder* (tabbed), *plain*. Workspace ground is a faint gingham in theme colours. Icons are Lucide; decoration is original pixel art, original SVG stickers and the rendered charms.

## 7. Interaction and animation
Motion answers an action: cover swap settles, charms drop and swing, ticks pop, rings sweep. Only the journal opening is a set piece. Transform and opacity only. `prefers-reduced-motion` disables all of it. Every drag has a button or keyboard equivalent.

The journal is rendered offline in Blender Cycles (`tools/journal-render`) with a shifted lens, so the cover is a perfect rectangle in frame and can hinge in CSS 3D. Base, covers, elastics and charms are separate transparent WebP layers, so options swap instantly and only what is worn is downloaded.

## 8. Technical architecture
React 19, TypeScript, Vite, React Router, TanStack Query, Supabase (Auth, Postgres, Storage), Motion, dnd-kit, date-fns, Lucide. Charts are small hand-written SVG components: five forms are needed and a library would weigh more than all of them.

```
src/config     brand, themes, archetypes, prompts, journal options, navigation
src/lib        dates, recurrence, streaks, money, stats (pure, unit tested)
src/data       backend interface, Supabase backend, preview backend, cache and mutations
src/auth       session, onboarding draft, profile bootstrap
src/ui         primitives, record editor, charts, pixel art, stickers
src/journal    the rendered journal
src/shell      sidebar, top bar, rail, search, quick add, reminders, companion
src/pages      one lazy chunk per page
supabase       migrations, config
```
**Preview mode:** with no Supabase variables the app runs on an IndexedDB backend and shows a permanent "Preview" notice. It is for looking around, not a substitute for accounts.

## 9. Database schema
See `supabase/migrations`. Rules that hold everywhere:
- every table has `user_id` (default `auth.uid()`), cascade from `auth.users`;
- links between records use composite foreign keys `(user_id, x_id)`, so one user cannot even point at another user's row;
- one source of truth: project cards, goal actions, priorities and calendar items are all `tasks`; brain-dump items and ideas are one table; savings totals and every percentage are derived;
- money is `bigint` thousandths of the currency unit, exact for 0, 2 and 3 decimal currencies;
- planner dates are `date` + `time` in the user's wall clock, so nothing shifts across time zones.

**Recurrence:** a series stores the rule. Occurrences are computed, and only become a `tasks` row (unique on series and date) when touched. Completing Monday therefore cannot affect Tuesday.

## 10. Authentication and authorization
Supabase email and password, optional verification, reset by email. RLS on every table for select, insert, update and delete, `authenticated` only. Account deletion is a `security definer` function limited to the caller.

## 11. Storage and synchronization
Private bucket `media`, path `<user id>/<uuid>.webp`, 5 MB, images only, enforced by the bucket and by policy. Images are re-encoded client-side (drops EXIF location) and shown with one-hour signed URLs. Cache refetches on focus and reconnect, which is what brings a second device up to date.

## 12. Implementation phases
1 foundation and journal · 2 accounts and data · 3 productivity · 4 development and money · 5 memoir · 6 Wrapped, stickers, companion, polish. Status in `PROGRESS.md`.

## 13. Testing strategy
Unit (Vitest): recurrence, streaks, money, dates, overlaps, wrapped. Integration against a real local Supabase: two accounts attempting every operation on each other's rows and files, for every table. End-to-end (Playwright): onboarding, auth, verification and reset emails, persistence, core flows, mobile, offline failure.

## 14. Deployment
See `docs/DEPLOYMENT.md`.
