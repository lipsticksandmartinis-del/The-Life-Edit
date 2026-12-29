import type { Art } from '@/ui/pixel'
/** Home widgets. `w` is the span on a 12-column grid. Order here is the default order. */
export const widgets: { id: string; name: string; art: Art; w: number }[] = [
  { id: 'priorities', name: 'Top three', art: 'crown', w: 5 }, { id: 'progress', name: 'Today’s progress', art: 'star', w: 3 }, { id: 'mood', name: 'Mood and energy', art: 'smile', w: 4 },
  { id: 'twist', name: 'Plot Twist', art: 'sparkle', w: 12 },
  { id: 'todo', name: 'To-do list', art: 'pen', w: 5 }, { id: 'schedule', name: 'Schedule', art: 'clock', w: 4 }, { id: 'shortcuts', name: 'Focus Studio and Plot Twist', art: 'cup', w: 4 }, { id: 'countdown', name: 'Countdown', art: 'calendar', w: 3 },
  { id: 'habits', name: 'Habits today', art: 'flower', w: 5 }, { id: 'goals', name: 'Goals', art: 'heart', w: 4 }, { id: 'quest', name: 'Side quest', art: 'key', w: 3 },
  { id: 'notes', name: 'Sticky notes', art: 'folder', w: 5 }, { id: 'journal', name: 'Recent journal', art: 'letter', w: 4 }, { id: 'notebooks', name: 'My notebooks', art: 'book', w: 3 },
  { id: 'edit', name: 'The Monthly Edit', art: 'letter', w: 12 },
  { id: 'calendar', name: 'Mini calendar', art: 'calendar', w: 4 }, { id: 'upcoming', name: 'Upcoming', art: 'camera', w: 4 }, { id: 'deadlines', name: 'Deadlines', art: 'gavel', w: 4 },
]
/** What a new Home starts with. Everything else waits in Edit home, and nobody's saved choices are touched. */
export const core = ['priorities', 'todo', 'schedule', 'shortcuts', 'calendar']
/** Calendar, upcoming and deadlines sit in the side rail on wide screens, and join the grid on small ones. */
export const railed = ['calendar', 'upcoming', 'deadlines']
/** Saved choices, plus any widget added since, each placed where it sits by default. */
export const withNew = (saved: { id: string; on: boolean }[]) => { const out = saved.filter((w) => widgets.some((x) => x.id === w.id)); widgets.forEach((w, i) => { if (out.some((x) => x.id === w.id)) return; const at = i ? out.findIndex((x) => x.id === widgets[i - 1].id) + 1 : 0; out.splice(at, 0, { id: w.id, on: core.includes(w.id) }) }); return out }
export const defaultWidgets = widgets.map((w) => ({ id: w.id, on: core.includes(w.id) }))
