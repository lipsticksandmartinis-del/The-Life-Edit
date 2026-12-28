import type { Habit, Row } from '@/data/types'
import { addDays, weekday, type Day } from './dates'
type H = Pick<Habit, 'weekdays' | 'starts_on'>; type Pause = Pick<Row<'habit_pauses'>, 'from_day' | 'to_day'>
export const isPaused = (ps: Pause[], d: Day) => ps.some((p) => d >= p.from_day && (!p.to_day || d < p.to_day))
/** Rest days and paused days are not scheduled, so they never break a streak or lower a rate. */
export const isScheduled = (h: H, ps: Pause[], d: Day) => d >= h.starts_on && h.weekdays.includes(weekday(d)) && !isPaused(ps, d)
export function streak(h: H, done: Set<Day>, ps: Pause[], today: Day): number {
  let n = 0
  for (let d = today, i = 0; d >= h.starts_on && i < 4000; d = addDays(d, -1), i++) {
    if (done.has(d)) { n++; continue }
    if (d === today || !isScheduled(h, ps, d)) continue // today is still open
    break
  }
  return n
}
export function longest(h: H, done: Set<Day>, ps: Pause[], today: Day): number {
  let best = 0, n = 0; const first = [...done].sort()[0]; if (!first) return 0
  for (let d = first < h.starts_on ? first : h.starts_on; d <= today; d = addDays(d, 1)) { if (done.has(d)) best = Math.max(best, ++n); else if (d !== today && isScheduled(h, ps, d)) n = 0 }
  return best
}
export function rate(h: H, done: Set<Day>, ps: Pause[], from: Day, to: Day): number | null {
  let s = 0, k = 0; for (let d = from; d <= to; d = addDays(d, 1)) if (isScheduled(h, ps, d)) { s++; if (done.has(d)) k++ }
  return s ? Math.round((k / s) * 100) : null
}
