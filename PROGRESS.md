# Progress

## Completed and tested
- [x] Build plan, design system, six themes, original art (Blender journal, pixel icons, stickers)
- [x] Onboarding: 5 covers, 8 leathers, 7 elastics, 10 charms with initials, opening page, 15 arcs, skippable opening
- [x] Accounts: sign up, confirm by email (same or another device), log in, log out, reset, change password, persistent session
- [x] Shell: notebooks, rail, search, quick add, mobile navigation
- [x] Home: widgets show, hide, reorder
- [x] Agenda: tasks, recurrence, top three, time blocks, calendar, projects, habits, routines, focus timer, brain dump, Sunday reset, reminders
- [x] Blueprint: vision board, goals, learning, ideas, life audit, money, evidence
- [x] Memoir: journal, letters, wellbeing, library, cinema, quotes, soundtrack, experiences, quests, museum, Wrapped and image export
- [x] Settings, companion, export with photos, account deletion
- [x] Row level security and private storage, two accounts, all 58 tables
- [x] Phone layout, keyboard basics, reduced motion, automated accessibility scan
- [x] Refinement: Playfair Display and DM Sans, five photographed charms, seven wallpapers plus theme checks, character portraits
- [x] Production build under the deployment security headers

## V2 (branch `v2`, not live)
- [x] Phase 1: shorter menu with More and grouped pages, Personalize, Your Archetype with original text only, Explore Premium page and waitlist
- [x] Phase 2: Side Quests library (30), Plot Twist, Bad Day Reset, Monthly Edit
- [x] Phase 3: Focus Studio (Corner Café, Pomodoro, espresso shot, drinks, stamps, sounds, full screen), My Life in Chapters
- [x] Phase 4: My Collection (points, showing up, 18 achievements, 6 earned charms, weekly challenge, café stamps), full checks
- [x] Premium made visible: top button, Home banner, previews in each section, counts without planner content
- [x] Home at full strength from the first visit (all widgets, open notebooks, Premium banner, companion offer), with a Corner Café card; choices in Edit home are kept, previews fold to one line, no window opens by itself
- [x] Interactive companion: greetings, next step, cheers, mood, reset and twist offers, café animations, six free accessories, Premium previews
- [x] Refinements: photo uploads closed (V1 photos kept), Inspiration Archive, streaming platforms, Surprise me, journal conflicts, changes kept offline, limits, CAPTCHA (off until a key is set), legal drafts, backup and restore rehearsed locally, test and backup workflows

## Built, not covered by an automated test
- [ ] Changing the account email address
- [ ] System browser notifications (in-app reminders are tested)
- [ ] Drag reordering of lists, widgets and charms (the arrow buttons for widgets are tested)
- [ ] Subscriptions, bills, wishlist, no-buy and money reflections beyond opening each tab
- [ ] Vision board resize, rotate and layering
- [ ] Safari, Firefox, real phones, and screen readers

## Blocked: needs the owner
- [ ] Supabase project, SMTP sender, Cloudflare Workers site, domain ([steps](docs/DEPLOYMENT.md))
- [x] Film and TV stills removed; characters show pixel emblems until authorised portraits are added
- [ ] Final product name
- [ ] Review and approve the drafted privacy policy and terms (`src/legal/config.ts`)
- [ ] Resend, domain, CAPTCHA keys and backup secrets ([steps](docs/OPERATIONS.md))

## Not built
- Server push or email reminders, instant sync between open devices
