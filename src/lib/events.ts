import type { CalEvent, Habit, Profile, Project, Goal, Row, Series, Task } from '@/data/types'
import { addDays, at, diff, yearlyIn, type Day } from './dates'
import { tasksBetween } from './recurrence'
export interface Occ { ev: CalEvent; start: Day; end: Day }
export function eventsBetween(events: CalEvent[], from: Day, to: Day): Occ[] {
  const out: Occ[] = []
  for (const ev of events) {
    const len = diff(ev.ends_on, ev.starts_on)
    if (!ev.yearly) { if (ev.starts_on <= to && ev.ends_on >= from) out.push({ ev, start: ev.starts_on, end: ev.ends_on }); continue }
    for (let y = Math.max(+from.slice(0, 4) - 1, +ev.starts_on.slice(0, 4)); y <= +to.slice(0, 4); y++) { const s = yearlyIn(ev.starts_on, y), e = addDays(s, len); if (s >= ev.starts_on && s <= to && e >= from) out.push({ ev, start: s, end: e }) }
  }
  return out.sort((a, b) => a.start.localeCompare(b.start) || (a.ev.all_day ? '' : a.ev.start_time!).localeCompare(b.ev.all_day ? '' : b.ev.start_time!))
}
export interface Due { key: string; id: string; title: string; day: Day; when: Date; fire: Date; kind: 'task' | 'event'; dismissed: boolean; notified: boolean }
/** Reminders are relative to their item, so rescheduling the item moves the reminder. Items without a time count from 9:00. */
export function reminders(rs: Row<'reminders'>[], tasks: Task[], series: Series[], events: CalEvent[], now: Date, today: Day): Due[] {
  const out: Due[] = [], from = addDays(today, -1), to = addDays(today, 31), ts = tasksBetween(tasks, series, from, to), es = eventsBetween(events, from, to)
  const add = (r: Row<'reminders'>, id: string, title: string, day: Day, time: string | null, kind: Due['kind']) => { const when = at(day, time ?? '09:00'), fire = new Date(+when - r.minutes_before * 60_000); if (+fire > +now - 86_400_000) out.push({ key: `${r.id}:${day}`, id: r.id, title, day, when, fire, kind, dismissed: (r.dismissed_for ?? '') >= day, notified: (r.notified_for ?? '') >= day }) }
  for (const r of rs) {
    if (r.event_id) for (const o of es) { if (o.ev.id === r.event_id) add(r, r.event_id, o.ev.title, o.start, o.ev.all_day ? null : o.ev.start_time, 'event') }
    else for (const t of ts) if (t.status !== 'done' && (r.task_id ? t.id === r.task_id : t.series_id === r.series_id)) add(r, t.id, t.title, t.due_date!, t.due_time, 'task')
  }
  return out.sort((a, b) => +a.fire - +b.fire)
}
export interface Deadline { id: string; title: string; day: Day; color: string; what: string; to: string }
export function deadlines(tasks: Task[], projects: Project[], goals: Goal[], from: Day): Deadline[] {
  return [
    ...projects.filter((p) => p.status === 'active' && p.deadline).map((p) => ({ id: p.id, title: p.name, day: p.deadline!, color: p.color, what: 'Project', to: `/agenda/projects/${p.id}` })),
    ...goals.filter((g) => g.status === 'active' && g.target_date).map((g) => ({ id: g.id, title: g.title, day: g.target_date!, color: 'pink', what: 'Goal', to: '/blueprint/goals' })),
    ...tasks.filter((t) => !t.series_id && !t.skipped && t.status !== 'done' && t.due_date && (t.priority === 3 || t.project_id)).map((t) => ({ id: t.id, title: t.title, day: t.due_date!, color: t.color || 'yellow', what: 'Task', to: `/agenda/today?day=${t.due_date}` })),
  ].filter((d) => d.day >= from).sort((a, b) => a.day.localeCompare(b.day))
}
export type { Habit, Profile }
