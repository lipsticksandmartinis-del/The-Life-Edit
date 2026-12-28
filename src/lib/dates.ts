import { addDays as add, differenceInCalendarDays, format, parse } from 'date-fns'
/** Planner days are plain 'yyyy-MM-dd' strings in the user's own wall clock. They are never converted to UTC. */
export type Day = string
export const toDay = (d: Date): Day => format(d, 'yyyy-MM-dd')
export const fromDay = (d: Day): Date => parse(d, 'yyyy-MM-dd', new Date(2000, 0, 1))
export const today = (): Day => toDay(new Date())
export const addDays = (d: Day, n: number): Day => toDay(add(fromDay(d), n))
export const diff = (a: Day, b: Day) => differenceInCalendarDays(fromDay(a), fromDay(b))
export const weekday = (d: Day) => fromDay(d).getDay()
export const monthOf = (d: Day): Day => d.slice(0, 7) + '-01'
export const addMonths = (d: Day, n: number): Day => { const [y, m] = d.split('-').map(Number), t = y * 12 + m - 1 + n; return `${String(Math.floor(t / 12)).padStart(4, '0')}-${String((t % 12 + 12) % 12 + 1).padStart(2, '0')}-01` }
export const daysInMonth = (d: Day) => new Date(+d.slice(0, 4), +d.slice(5, 7), 0).getDate()
export const startOfWeek = (d: Day, first = 1): Day => addDays(d, -((weekday(d) - first + 7) % 7))
export const range = (from: Day, n: number): Day[] => Array.from({ length: n }, (_, i) => addDays(from, i))
export const monthGrid = (month: Day, first = 1): Day[] => { const s = startOfWeek(monthOf(month), first); return range(s, Math.ceil((diff(monthOf(month), s) + daysInMonth(month)) / 7) * 7) }
let loc = 'en-US', h12 = true
export const setLocale = (l: string, hour12: boolean) => { try { new Intl.DateTimeFormat(l); loc = l } catch { loc = 'en-US' } h12 = hour12 }
export const locale = () => loc
export const fmt = (d: Day, o: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) => new Intl.DateTimeFormat(loc, o).format(fromDay(d))
export const fmtLong = (d: Day) => fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })
export const fmtFull = (d: Day) => fmt(d, { day: 'numeric', month: 'long', year: 'numeric' })
export const fmtMonth = (d: Day) => fmt(d, { month: 'long', year: 'numeric' })
export const relDay = (d: Day) => { const n = diff(d, today()); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : fmt(d, { weekday: 'short', day: 'numeric', month: 'short', ...(d.slice(0, 4) !== today().slice(0, 4) && { year: 'numeric' }) }) }
export const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
export const toTime = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
export const fmtTime = (t: string | number) => { const m = typeof t === 'number' ? t : toMin(t); return new Intl.DateTimeFormat(loc, { hour: 'numeric', minute: '2-digit', hour12: h12 }).format(new Date(2000, 0, 1, Math.floor(m / 60), m % 60)) }
export const at = (d: Day, t: string) => { const x = fromDay(d); x.setHours(+t.slice(0, 2), +t.slice(3, 5)); return x }
export const dur = (min: number) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ''}`)
/** Next date a yearly item falls on, from a given day. 29 February lands on 28 February in common years. */
export function nextYearly(start: Day, from: Day): Day {
  for (let y = +from.slice(0, 4); ; y++) { const c = yearlyIn(start, y); if (c >= from && c >= start) return c }
}
export const yearlyIn = (start: Day, y: number): Day => { const md = start.slice(5), yy = String(y).padStart(4, '0'); return md === '02-29' && daysInMonth(`${yy}-02-01`) < 29 ? `${yy}-02-28` : `${yy}-${md}` }

/** For use mid-sentence: lowers "Today" and "Tomorrow" but keeps the capitals of weekdays and months. */
export const lowDay = (s: string) => s.replace(/^(Today|Tomorrow|Yesterday)/, (w) => w.toLowerCase())
