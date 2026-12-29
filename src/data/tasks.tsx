/** Every way a task can change goes through here, so the planner, calendar, projects, goals and priorities always agree. */
import { useMemo } from 'react'
import { withNew } from '@/config/widgets'
import { fmt, today, weekday, type Day } from '@/lib/dates'
import { describe, fromSeries, isVirtual, tasksBetween } from '@/lib/recurrence'
import { ask, Btn, Dialog } from '@/ui/kit'
import { edit, nextSort, type Field } from '@/ui/editor'
import { store } from '@/ui/store'
import { toast } from '@/ui/toast'
import { db, peek, useRows } from './db'
import type { Insert, Patch, Series, Task } from './types'

export function useTasks(from: Day, to: Day): Task[] { const t = useRows('tasks'), s = useRows('task_series'); return useMemo(() => tasksBetween(t, s, from, to), [t, s, from, to]) }
/** Unfinished one-off tasks from earlier days. */
export function useOverdue(day: Day): Task[] { const t = useRows('tasks'); return useMemo(() => t.filter((x) => !x.skipped && !x.series_id && x.status !== 'done' && x.due_date && x.due_date < day).sort((a, b) => a.due_date!.localeCompare(b.due_date!)), [t, day]) }
/** Colour: the task's own, else its category's, else its project's. */
export function useTaskColor() { const c = useRows('categories'), p = useRows('projects'); return (t: Pick<Task, 'color' | 'category_id' | 'project_id'>) => t.color || c.find((x) => x.id === t.category_id)?.color || p.find((x) => x.id === t.project_id)?.color || 'milk' }

/** A computed occurrence becomes a real row the first time it is touched; the rest of its series is unaffected. */
export async function patchTask(t: Task, patch: Patch<'tasks'>): Promise<Task> {
  if (!isVirtual(t.id)) return db.update('tasks', t.id, patch)
  const have = peek('tasks').find((x) => x.series_id === t.series_id && x.occurrence_date === t.occurrence_date); if (have) return db.update('tasks', have.id, patch)
  const { id: _i, user_id: _u, created_at: _c, updated_at: _p, sort: _s, ...rest } = t; return db.insert('tasks', { ...rest, sort: 0, ...patch })
}
export const setStatus = (t: Task, status: string) => patchTask(t, { status, completed_at: status === 'done' ? (t.completed_at ?? new Date().toISOString()) : null })
export const toggleTask = async (t: Task) => { await setStatus(t, t.status !== 'done' ? 'done' : 'todo').catch(() => {}) }
export async function moveTask(t: Task, day: Day | null) { await patchTask(t, { due_date: day }); if (!isVirtual(t.id)) { const p = peek('daily_priorities').filter((x) => x.task_id === t.id && x.day !== day); if (p.length) await db.remove('daily_priorities', p.map((x) => x.id)) } toast(day ? `Moved to ${fmt(day, { weekday: 'long', day: 'numeric', month: 'long' })}` : 'Date removed') }
export async function removeTask(t: Task) {
  if (t.series_id) { if (isVirtual(t.id)) await patchTask(t, { skipped: true }); else await db.update('tasks', t.id, { skipped: true, status: 'todo', completed_at: null }); return }
  await db.remove('tasks', t.id)
}
/** Ends a series but keeps what was already completed as ordinary finished tasks. */
export async function removeSeries(id: string) {
  for (const t of peek('tasks').filter((x) => x.series_id === id && x.status === 'done')) await db.update('tasks', t.id, { series_id: null, occurrence_date: null })
  await db.remove('task_series', id)
}
export async function setPriority(t: Task, day: Day, slot: number) {
  const all = peek('daily_priorities').filter((p) => p.day === day), real = isVirtual(t.id) ? await patchTask(t, {}) : t, old = all.find((p) => p.slot === slot), dup = all.find((p) => p.task_id === real.id)
  if (dup) await db.remove('daily_priorities', dup.id); if (old && old !== dup) await db.remove('daily_priorities', old.id); await db.insert('daily_priorities', { day, slot, task_id: real.id })
}
type Ref = { task_id?: string; series_id?: string; event_id?: string }
export async function setReminder(ref: Ref, minutes: string) {
  const [k, id] = Object.entries(ref)[0] as [keyof Ref, string], old = peek('reminders').find((r) => r[k] === id)
  if (minutes === '') { if (old) await db.remove('reminders', old.id) } else if (!old) await db.insert('reminders', { ...ref, minutes_before: +minutes }); else if (old.minutes_before !== +minutes) await db.update('reminders', old.id, { minutes_before: +minutes, dismissed_for: null, notified_for: null })
}
export const reminderOf = (ref: Ref) => { const [k, id] = Object.entries(ref)[0] as [keyof Ref, string], r = peek('reminders').find((x) => x[k] === id); return r ? String(r.minutes_before) : '' }
export const remindOptions: [string, string][] = [['', 'No reminder'], ['0', 'At the time'], ['5', '5 minutes before'], ['10', '10 minutes before'], ['30', '30 minutes before'], ['60', '1 hour before'], ['1440', '1 day before'], ['10080', '1 week before']]
export const priorities: [string, string][] = [['0', 'None'], ['1', 'Low'], ['2', 'Medium'], ['3', 'High']]

const shared = (): Field[] => [
  { name: 'title', label: 'Task', required: true, placeholder: 'What needs doing?' }, { name: 'description', label: 'Details', type: 'area' },
]
const tail = (): Field[] => [
  { name: 'priority', label: 'Priority', type: 'select', options: priorities, half: true }, { name: 'category_id', label: 'Category', type: 'category', kind: 'task', half: true },
  { name: 'project_id', label: 'Project', type: 'select', half: true, nullable: true, options: () => [['', 'None'], ...peek('projects').filter((p) => p.status === 'active').map((p) => [p.id, p.name] as [string, string])] },
]
const repeatFields = (when: (v: Record<string, unknown>) => boolean): Field[] => [
  { name: 'every', label: 'Repeat every', type: 'number', min: 1, max: 99, half: true, show: (v) => when(v) && v.repeat === 'custom' }, { name: 'unit', label: 'Unit', type: 'select', half: true, options: [['day', 'Days'], ['week', 'Weeks'], ['month', 'Months']], show: (v) => when(v) && v.repeat === 'custom' },
  { name: 'weekdays', label: 'On these days', type: 'days', show: (v) => when(v) && (v.repeat === 'week' || (v.repeat === 'custom' && v.unit === 'week')) }, { name: 'ends_on', label: 'Ends on (optional)', type: 'date', half: true, show: (v) => when(v) && v.repeat !== '' },
]
const repeatOptions: [string, string][] = [['', 'Does not repeat'], ['day', 'Every day'], ['week', 'Every week'], ['month', 'Every month'], ['custom', 'Custom']]
const rule = (v: Record<string, unknown>, start: Day) => { const c = v.repeat === 'custom', unit = (c ? v.unit : v.repeat) as string, days = v.weekdays as number[]; return { unit, every: c ? Number(v.every) || 1 : 1, weekdays: unit === 'week' ? (days.length ? days : [weekday(start)]) : [], starts_on: start, ends_on: (v.ends_on as string) || null } }
const endCheck = (v: Record<string, unknown>) => (v.repeat && v.ends_on && String(v.ends_on) < String(v.due_date ?? v.starts_on ?? today()) ? 'The repeat ends before it starts.' : undefined)

export function newTask(defaults: Partial<Insert<'tasks'>> = {}) { taskForm(null, { due_date: today(), ...defaults }) }
const chooser = store<Task | null>(null)
export const editTask = (t: Task) => (t.series_id ? chooser.set(t) : taskForm(t))
function taskForm(t: Task | null, defaults: Partial<Insert<'tasks'>> = {}) {
  const single = !!t?.series_id
  edit<'tasks'>({
    table: 'tasks', noun: 'task', row: t, wide: true, defaults: { ...defaults, repeat: '', every: 1, unit: 'week', weekdays: [], remind: t && !isVirtual(t.id) ? reminderOf({ task_id: t.id }) : '' } as never, check: endCheck,
    fields: [...shared(), { name: 'due_date', label: 'Date', type: 'date', half: true }, { name: 'due_time', label: 'Time', type: 'time', half: true }, ...(single ? [] : [{ name: 'repeat', label: 'Repeat', type: 'select', half: true, options: repeatOptions } as Field, ...repeatFields((v) => !!v.repeat)]),
      { name: 'remind', label: 'Reminder', type: 'select', half: true, options: remindOptions }, ...tail(),
      { name: 'goal_id', label: 'Step towards goal', type: 'select', half: true, nullable: true, show: (v) => !v.repeat, options: () => [['', 'None'], ...peek('goals').filter((g) => g.status !== 'done').map((g) => [g.id, g.title] as [string, string])] }, { name: 'color', label: 'Colour', type: 'color', none: true }],
    save: async (v) => {
      const { repeat, every: _e, unit: _u, weekdays: _w, ends_on: _n, remind, ...f } = v, data = { ...f, priority: Number(f.priority) } as Patch<'tasks'>, start = (f.due_date as string) || today()
      if (repeat) {
        const { due_date: _d, goal_id: _g, ...base } = data, s = await db.insert('task_series', { ...(base as object), title: f.title as string, ...rule(v, start) } as Insert<'task_series'>)
        if (t) await db.update('tasks', t.id, { ...data, due_date: start, series_id: s.id, occurrence_date: start }); await setReminder({ series_id: s.id }, String(remind)); return s
      }
      const r = t ? await patchTask(t, data) : await db.insert('tasks', { ...defaults, ...data, title: f.title as string, sort: nextSort('tasks') }); await setReminder({ task_id: r.id }, String(remind)); return r
    },
    remove: t ? () => removeTask(t) : false,
  })
}
export function editSeries(s: Series) {
  const kind = s.every > 1 ? 'custom' : s.unit
  edit<'task_series'>({
    table: 'task_series', noun: 'repeating task', row: { ...s, repeat: kind, remind: reminderOf({ series_id: s.id }) } as never, wide: true, check: endCheck,
    fields: [...shared(), { name: 'repeat', label: 'Repeat', type: 'select', half: true, options: repeatOptions.slice(1) }, { name: 'starts_on', label: 'Starts on', type: 'date', required: true, half: true }, ...repeatFields(() => true), { name: 'due_time', label: 'Time', type: 'time', half: true }, { name: 'remind', label: 'Reminder', type: 'select', half: true, options: remindOptions }, ...tail(), { name: 'color', label: 'Colour', type: 'color', none: true }],
    save: async (v) => { const { repeat: _r, remind, every: _e, unit: _u, weekdays: _w, ends_on: _n, ...f } = v, r = await db.update('task_series', s.id, { ...(f as object), priority: Number(f.priority), ...rule(v, f.starts_on as string) }); await setReminder({ series_id: s.id }, String(remind)); return r },
    remove: () => removeSeries(s.id),
  })
}
/** "This one or all of them?" */
export function SeriesChooser() {
  const t = chooser.use(), s = useRows('task_series').find((x) => x.id === t?.series_id); if (!t || !s) return null
  const close = () => chooser.set(null)
  return <Dialog title={t.title} onClose={close}><p className="muted">{describe(s)}. Completing or changing one day never touches the others.</p><div className="choices">
    <Btn onClick={() => { close(); taskForm(t) }}>Edit this day only</Btn><Btn onClick={() => { close(); editSeries(s) }}>Edit the whole series</Btn>
    <Btn onClick={() => { close(); void removeTask(t).then(() => toast('Skipped for this day')).catch(() => {}) }}>Skip this day</Btn>
    <Btn kind="bad" onClick={async () => { close(); if (await ask({ title: 'Delete the whole series?', body: 'Finished occurrences stay in your history. Everything else goes.', action: 'Delete series' })) await removeSeries(s.id).catch(() => {}) }}>Delete the whole series</Btn></div></Dialog>
}
export const previewOccurrence = fromSeries
/** Asking for a countdown on Home puts the widget there. */
function showCountdown() { const p = peek('profiles')[0], w = p && withNew(p.widgets as { id: string; on: boolean }[]); if (w?.some((x) => x.id === 'countdown' && !x.on)) void db.update('profiles', p.id, { widgets: w.map((x) => (x.id === 'countdown' ? { ...x, on: true } : x)) }).catch(() => {}) }
export function newEvent(defaults: Partial<Insert<'events'>> = {}, row?: Patch<'events'> & { id: string }) {
  edit<'events'>({
    table: 'events', noun: 'event', wide: true, row: row as never, defaults: { starts_on: today(), ends_on: '', all_day: false, start_time: '09:00', end_time: '10:00', kind: 'event', color: 'blue', remind: row ? reminderOf({ event_id: row.id }) : '10', ...defaults } as never,
    fields: [{ name: 'title', label: 'Event', required: true }, { name: 'kind', label: 'Type', type: 'select', half: true, options: [['event', 'Event'], ['appointment', 'Appointment'], ['important', 'Important date'], ['birthday', 'Birthday']] }, { name: 'location', label: 'Place', half: true },
      { name: 'starts_on', label: 'Starts', type: 'date', required: true, half: true }, { name: 'ends_on', label: 'Ends', type: 'date', half: true, show: (v) => v.kind !== 'birthday' }, { name: 'all_day', label: 'All day', type: 'check', show: (v) => v.kind !== 'birthday' },
      { name: 'start_time', label: 'From', type: 'time', half: true, show: (v) => !v.all_day && v.kind !== 'birthday' }, { name: 'end_time', label: 'Until', type: 'time', half: true, show: (v) => !v.all_day && v.kind !== 'birthday' },
      { name: 'yearly', label: 'Repeats every year', type: 'check', show: (v) => v.kind !== 'birthday' }, { name: 'countdown', label: 'Show a countdown on my home page', type: 'check' }, { name: 'remind', label: 'Reminder', type: 'select', half: true, options: remindOptions }, { name: 'color', label: 'Colour', type: 'color' }, { name: 'description', label: 'Notes', type: 'area' }],
    check: (v) => { const e = (v.ends_on as string) || (v.starts_on as string); if (e < String(v.starts_on)) return 'The event ends before it starts.'; if (!v.all_day && v.kind !== 'birthday') { if (!v.start_time) return 'Add a start time, or mark it as all day.'; if (e === v.starts_on && v.end_time && String(v.end_time) <= String(v.start_time)) return 'The end time is before the start time.' } return undefined },
    save: async (v) => { const { remind, ...f } = v, b = f.kind === 'birthday', data = { ...f, all_day: b || !!f.all_day, yearly: b || !!f.yearly, start_time: b || f.all_day ? null : f.start_time, end_time: b || f.all_day ? null : f.end_time, ends_on: b ? f.starts_on : f.ends_on || f.starts_on } as Insert<'events'>; const r = row ? await db.update('events', row.id, data) : await db.insert('events', data); if (f.countdown) showCountdown(); await setReminder({ event_id: r.id }, String(remind)); return r },
  })
}
export function newBlock(defaults: { day: Day; start_min?: number; end_min?: number; task_id?: string | null; title?: string; color?: string }, row?: { id: string; start_min: number; end_min: number }) {
  const t = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`, m = (s: string) => +s.slice(0, 2) * 60 + +s.slice(3, 5), s0 = row?.start_min ?? defaults.start_min ?? 540, e0 = row?.end_min ?? defaults.end_min ?? Math.min(1440, s0 + 60)
  edit<'time_blocks'>({
    table: 'time_blocks', noun: 'time block', row: row ? ({ ...defaults, ...row, from: t(s0), to: t(e0 === 1440 ? 0 : e0) } as never) : null, defaults: { color: 'blue', ...defaults, from: t(s0), to: t(e0 % 1440) } as never,
    fields: [{ name: 'title', label: 'What is this time for?', placeholder: 'Leave empty to use the task name' }, { name: 'task_id', label: 'Linked task', type: 'select', nullable: true, options: () => [['', 'None'], ...peek('tasks').filter((x) => !x.skipped && (x.status !== 'done' || x.id === defaults.task_id) && (!x.due_date || x.due_date === defaults.day || x.id === defaults.task_id)).map((x) => [x.id, x.title] as [string, string])] }, { name: 'day', label: 'Date', type: 'date', required: true, half: true }, { name: 'from', label: 'From', type: 'time', required: true, half: true }, { name: 'to', label: 'Until', type: 'time', required: true, half: true }, { name: 'color', label: 'Colour', type: 'color' }],
    check: (v) => (!v.title && !v.task_id ? 'Add a title or link a task.' : (m(String(v.to)) || 1440) <= m(String(v.from)) ? 'The end time is before the start time.' : undefined),
    save: async (v) => { const { from, to, ...f } = v, data = { ...f, title: (f.title as string) || peek('tasks').find((x) => x.id === f.task_id)?.title || 'Time block', start_min: m(String(from)), end_min: m(String(to)) || 1440 } as Insert<'time_blocks'>; return row ? db.update('time_blocks', row.id, data) : db.insert('time_blocks', data) },
  })
}
