import type { Series, Task } from '@/data/types'
import { addDays, addMonths, daysInMonth, diff, monthOf, startOfWeek, weekday, type Day } from './dates'
type Rule = Pick<Series, 'unit' | 'every' | 'weekdays' | 'starts_on' | 'ends_on'>
/** Does the series fall on this day? Monthly rules on the 29th–31st use the last day of shorter months. */
export function occursOn(s: Rule, d: Day): boolean {
  if (d < s.starts_on || (s.ends_on && d > s.ends_on)) return false
  if (s.unit === 'day') return diff(d, s.starts_on) % s.every === 0
  if (s.unit === 'week') {
    const days = s.weekdays.length ? s.weekdays : [weekday(s.starts_on)]
    return days.includes(weekday(d)) && (diff(startOfWeek(d), startOfWeek(s.starts_on)) / 7) % s.every === 0
  }
  const months = (+d.slice(0, 4) - +s.starts_on.slice(0, 4)) * 12 + +d.slice(5, 7) - +s.starts_on.slice(5, 7)
  return months % s.every === 0 && +d.slice(8) === Math.min(+s.starts_on.slice(8), daysInMonth(d))
}
export const isVirtual = (id: string) => id.startsWith('v:')
export const virtualId = (series: string, d: Day) => `v:${series}:${d}`
export const fromSeries = (s: Series, d: Day): Task => ({
  id: virtualId(s.id, d), user_id: s.user_id, created_at: s.created_at, updated_at: s.updated_at, title: s.title, description: s.description, category_id: s.category_id, color: s.color, priority: s.priority,
  due_date: d, due_time: s.due_time, status: 'todo', completed_at: null, sort: 1e9, project_id: s.project_id, goal_id: null, series_id: s.id, occurrence_date: d, skipped: false,
})
/** Real tasks plus computed occurrences in a window. A stored row always replaces the computed one for its original date. */
export function tasksBetween(tasks: Task[], series: Series[], from: Day, to: Day): Task[] {
  const touched = new Set(tasks.filter((t) => t.series_id).map((t) => virtualId(t.series_id!, t.occurrence_date!)))
  const out = tasks.filter((t) => !t.skipped && t.due_date && t.due_date >= from && t.due_date <= to)
  for (let d = from; d <= to; d = addDays(d, 1)) for (const s of series) if (occursOn(s, d) && !touched.has(virtualId(s.id, d))) out.push(fromSeries(s, d))
  return out.sort(byOrder)
}
export const byOrder = (a: Task, b: Task) => a.sort - b.sort || (a.due_time ?? '99').localeCompare(b.due_time ?? '99') || a.title.localeCompare(b.title)
export function describe(s: Rule): string {
  const n = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], e = s.every
  if (s.unit === 'day') return e === 1 ? 'Every day' : `Every ${e} days`
  if (s.unit === 'week') { const w = (s.weekdays.length ? s.weekdays : [weekday(s.starts_on)]).slice().sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map((x) => n[x]).join(', '); return e === 1 ? `Weekly on ${w}` : `Every ${e} weeks on ${w}` }
  return `${e === 1 ? 'Monthly' : `Every ${e} months`} on day ${+s.starts_on.slice(8)}`
}
export const monthsBetween = (a: Day, b: Day) => { const out: Day[] = []; for (let m = monthOf(a); m <= monthOf(b); m = addMonths(m, 1)) out.push(m); return out }
