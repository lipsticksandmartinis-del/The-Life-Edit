import type { Row, Table } from '@/data/types'
import { longest } from './habits'
import { toDay } from './dates'
export type Data = { [T in Table]?: Row<T>[] }
export type Stat = { id: string; label: string; value: number; note?: string; color: string }
export const wrappedTables = ['goals', 'books', 'habits', 'habit_logs', 'habit_pauses', 'journal_entries', 'experiences', 'quests', 'focus_sessions', 'songs', 'evidence', 'tasks', 'memories', 'watchlist'] as const
/** Everything here is counted from records dated in the chosen year. Empty figures are left out, never invented. */
export function wrapped(d: Data, year: number, today: string) {
  const y = String(year), inY = (s?: string | null) => !!s && s.slice(0, 4) === y, tsY = (s?: string | null) => !!s && toDay(new Date(s)).slice(0, 4) === y
  const goals = (d.goals ?? []).filter((g) => g.status === 'done' && inY(g.completed_on)), books = (d.books ?? []).filter((b) => b.status === 'done' && inY(b.finished_on)), pages = books.reduce((a, b) => a + (b.pages ?? 0), 0)
  const logs = (d.habit_logs ?? []).filter((l) => inY(l.day)), entries = (d.journal_entries ?? []).filter((e) => inY(e.day)), words = entries.reduce((a, e) => a + (e.body.trim() ? e.body.trim().split(/\s+/).length : 0), 0)
  const focus = (d.focus_sessions ?? []).filter((s) => s.kind === 'focus' && inY(s.day)), hours = focus.reduce((a, s) => a + s.seconds, 0) / 3600
  const exp = (d.experiences ?? []).filter((e) => inY(e.done_on)), quests = (d.quests ?? []).filter((q) => q.status === 'done' && inY(q.done_on)), ev = (d.evidence ?? []).filter((e) => inY(e.day)), tasks = (d.tasks ?? []).filter((t) => t.status === 'done' && tsY(t.completed_at)), mem = (d.memories ?? []).filter((m) => inY(m.day)), films = (d.watchlist ?? []).filter((w) => w.status === 'watched' && inY(w.watched_on))
  const end = today.slice(0, 4) === y ? today : `${y}-12-31`
  const best = (d.habits ?? []).map((h) => ({ h, n: longest(h, new Set(logs.filter((l) => l.habit_id === h.id).map((l) => l.day)), (d.habit_pauses ?? []).filter((p) => p.habit_id === h.id), end) })).sort((a, b) => b.n - a.n)[0]
  const plural = (n: number, a: string, b = a + 's') => (n === 1 ? a : b)
  const all: Stat[] = [
    { id: 'goals', label: plural(goals.length, 'goal reached', 'goals reached'), value: goals.length, note: goals[0]?.title, color: 'pink' },
    { id: 'books', label: plural(books.length, 'book finished', 'books finished'), value: books.length, note: pages ? `${pages.toLocaleString()} pages` : undefined, color: 'lilac' },
    { id: 'habits', label: plural(logs.length, 'habit tick', 'habit ticks'), value: logs.length, note: best?.n ? `Best run: ${best.n} days of ${best.h.name}` : undefined, color: 'green' },
    { id: 'journal', label: plural(entries.length, 'journal entry', 'journal entries'), value: entries.length, note: words ? `${words.toLocaleString()} words` : undefined, color: 'yellow' },
    { id: 'focus', label: plural(focus.length, 'focus session'), value: focus.length, note: hours >= 1 ? `${Math.floor(hours)} hours` : undefined, color: 'blue' },
    { id: 'experiences', label: plural(exp.length, 'experience lived', 'experiences lived'), value: exp.length, note: exp[0]?.title, color: 'peach' },
    { id: 'quests', label: plural(quests.length, 'side quest'), value: quests.length, note: quests[0]?.title, color: 'pink' },
    { id: 'evidence', label: plural(ev.length, 'proud moment'), value: ev.length, note: ev[0]?.title, color: 'yellow' },
    { id: 'tasks', label: plural(tasks.length, 'task done', 'tasks done'), value: tasks.length, color: 'green' },
    { id: 'memories', label: plural(mem.length, 'memory kept', 'memories kept'), value: mem.length, color: 'blue' },
    { id: 'films', label: plural(films.length, 'film or series', 'films and series'), value: films.length, color: 'lilac' },
  ]
  return { stats: all.filter((s) => s.value > 0), songs: (d.songs ?? []).filter((s) => inY(s.month)).sort((a, b) => a.month.localeCompare(b.month)) }
}
