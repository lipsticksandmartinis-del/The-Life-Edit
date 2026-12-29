import type { Art } from '@/ui/pixel'
/** `group` lists pages that share one link and show as tabs above the page. `more` pages sit under "More". Every page keeps its own address, so old links still work. */
export interface NavItem { to: string; name: string; art: Art; group?: [to: string, name: string][]; more?: boolean }
export const nav: { base: string; items: NavItem[] }[] = [
  { base: 'agenda', items: [
    { to: '/agenda/today', name: 'Today', art: 'sun' }, { to: '/agenda/calendar', name: 'Calendar', art: 'calendar' },
    { to: '/agenda/projects', name: 'Projects & Ideas', art: 'folder', group: [['/agenda/projects', 'Projects'], ['/blueprint/ideas', 'Ideas'], ['/agenda/dump', 'Brain dump']] },
    { to: '/agenda/habits', name: 'Habits & Routines', art: 'flower', group: [['/agenda/habits', 'Habits'], ['/agenda/routines', 'Routines']] }] },
  { base: 'blueprint', items: [
    { to: '/blueprint/goals', name: 'Goals & Learning', art: 'heart', group: [['/blueprint/goals', 'Goals'], ['/blueprint/learning', 'Learning']] },
    { to: '/blueprint/vision', name: 'Vision Board', art: 'eye' }, { to: '/blueprint/archetype', name: 'Your Archetype', art: 'crown' },
    { to: '/agenda/reset', name: 'Rituals & Resets', art: 'cup', group: [['/agenda/reset', 'Sunday reset'], ['/agenda/bad-day', 'Bad day reset'], ['/blueprint/audit', 'Life audit']] },
    { to: '/blueprint/money', name: 'Money', art: 'coin', more: true }, { to: '/blueprint/evidence', name: 'Evidence folder', art: 'star', more: true }] },
  { base: 'memoir', items: [
    { to: '/memoir/journal', name: 'Journal', art: 'letter' }, { to: '/memoir/chapters', name: 'My Life in Chapters', art: 'camera', group: [['/memoir/chapters', 'Chapters'], ['/memoir/museum', 'Museum of Memories']] },
    { to: '/memoir/letters', name: 'Future letters', art: 'key', more: true }, { to: '/memoir/wellbeing', name: 'Wellbeing', art: 'drop', more: true }, { to: '/memoir/library', name: 'The Library', art: 'book', more: true },
    { to: '/memoir/cinema', name: 'The Cinema', art: 'film', more: true }, { to: '/memoir/quotes', name: 'Quotes and songs', art: 'lips', more: true }, { to: '/memoir/wrapped', name: 'Wrapped', art: 'bow', more: true }] },
]
/** Destinations of their own, below the notebooks. */
export const places: NavItem[] = [
  { to: '/agenda/focus', name: 'Focus Studio', art: 'cup' },
  { to: '/memoir/quests', name: 'Side Quests', art: 'shoe', group: [['/memoir/quests', 'Side quests'], ['/memoir/experiences', 'My experiences']] },
  { to: '/personalize', name: 'Personalize', art: 'hanger' }, { to: '/settings', name: 'Settings', art: 'cursor' },
]
/** Every page with a name, for search. */
export const pages = [...nav.flatMap((n) => n.items), ...places, { to: '/premium', name: 'Premium', art: 'sparkle' } as NavItem].flatMap((x) => (x.group ? x.group.map(([to, name]) => ({ to, name, art: x.art })) : [x]))
/** The notebook a page belongs to, if any. */
export const notebookOf = (path: string) => nav.find((n) => n.items.some((x) => path === x.to || path.startsWith(`${x.to}/`) || x.group?.some(([to]) => to === path)))?.base
export const groupOf = (path: string) => [...nav.flatMap((n) => n.items), ...places].find((x) => x.group?.some(([to]) => to === path))?.group
