/** Works out points, runs, achievements and the weekly challenge from what is already in the planner. Pure functions, so they are easy to test. */
import { achievements, CHALLENGE_POINTS, challenges, points, type Kind, type Totals } from '@/config/collection'
import type { Row, Table } from '@/data/types'
import { addDays, diff, startOfWeek, toDay, type Day } from './dates'
/** `day` is empty when the record does not say when it happened. */
export interface Act { kind: Kind; day: Day; minutes?: number }
export type Get = <T extends Table>(t: T) => Row<T>[]
export const sources: Table[] = ['tasks', 'habit_logs', 'journal_entries', 'focus_sessions', 'quests', 'rituals', 'weekly_reviews', 'memories', 'books', 'milestones', 'goals', 'chapter_items', 'achievements']
const when = (iso: string | null) => (iso ? toDay(new Date(iso)) : '')
export function acts(get: Get): Act[] {
  return [
    ...get('tasks').filter((t) => t.status === 'done').map((t): Act => ({ kind: 'task', day: when(t.completed_at) })),
    ...get('habit_logs').map((h): Act => ({ kind: 'habit', day: h.day })),
    ...get('journal_entries').filter((e) => (e.title + e.body).trim()).map((e): Act => ({ kind: 'journal', day: e.day })),
    ...get('focus_sessions').filter((s) => s.kind === 'focus').map((s): Act => ({ kind: 'focus', day: s.day, minutes: s.seconds / 60 })),
    ...get('quests').filter((q) => q.status === 'done').map((q): Act => ({ kind: 'quest', day: q.done_on ?? '' })),
    ...get('rituals').filter((r) => r.completed_at).map((r): Act => ({ kind: 'ritual', day: r.day })), ...get('weekly_reviews').filter((r) => r.completed_at).map((r): Act => ({ kind: 'ritual', day: when(r.completed_at) })),
    ...get('memories').map((m): Act => ({ kind: 'memory', day: when(m.created_at) })),
    ...get('books').filter((b) => b.status === 'done').map((b): Act => ({ kind: 'book', day: b.finished_on ?? '' })),
    ...get('milestones').filter((m) => m.done).map((): Act => ({ kind: 'milestone', day: '' })), ...get('goals').filter((g) => g.status === 'done').map((g): Act => ({ kind: 'goal', day: g.completed_on ?? '' })),
  ]
}
export function totals(get: Get, list = acts(get)): Totals {
  const of = Object.fromEntries(Object.keys(points).map((k) => [k, 0])) as Totals['of'], pages: Record<string, number> = {}; let minutes = 0
  for (const a of list) { of[a.kind]++; minutes += a.minutes ?? 0 }
  for (const i of get('chapter_items')) pages[i.chapter_id] = (pages[i.chapter_id] ?? 0) + 1
  const weeks = get('achievements').filter((a) => a.key.startsWith('week:')).length
  return { of, minutes: Math.round(minutes), corners: Object.values(of).filter(Boolean).length, fullest: Math.max(0, ...Object.values(pages)), challenges: weeks, points: list.reduce((n, a) => n + points[a.kind][0], 0) + weeks * CHALLENGE_POINTS }
}
/** Challenges always run Monday to Sunday, whatever day the calendar starts on, so changing that setting cannot repeat or skip one. */
export function weekly(list: Act[], today: Day) {
  const from = startOfWeek(today, 1), to = addDays(from, 6), n = Math.round(diff(from, '2027-01-04') / 7), c = challenges[((n % challenges.length) + challenges.length) % challenges.length], mine = list.filter((a) => a.day >= from && a.day <= to && (!c.kind || a.kind === c.kind))
  const have = c.by === 'count' ? mine.length : new Set(mine.map((a) => (c.by === 'days' ? a.day : a.kind))).size
  return { c, have: Math.min(have, c.need), done: have >= c.need, key: `week:${from}`, from, to }
}
/** Up to this many quiet days in a row leave a run intact. */
export const REST = 2
export function runs(list: Act[], today: Day) {
  const days = [...new Set(list.map((a) => a.day).filter((d) => d && d <= today))].sort(); let n = 0, longest = 0
  days.forEach((d, i) => { n = i && diff(d, days[i - 1]) <= REST + 1 ? n + 1 : 1; longest = Math.max(longest, n) })
  return { now: days.length && diff(today, days[days.length - 1]) <= REST + 1 ? n : 0, longest }
}
/** Keys that have been reached but are not stored yet. Working from half-loaded data is safe: it can only find too few. */
export function due(get: Get, today: Day): string[] {
  const list = acts(get), have = new Set(get('achievements').map((a) => a.key)), w = weekly(list, today), t = totals(get, list)
  if (w.done && !have.has(w.key)) { t.challenges++; t.points += CHALLENGE_POINTS }
  return [...(w.done ? [w.key] : []), ...achievements.filter((a) => a.have(t) >= a.need).map((a) => a.id)].filter((k) => !have.has(k))
}
