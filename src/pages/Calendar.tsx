import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useProfile } from '@/auth/session'
import { db, useRows } from '@/data/db'
import { editTask, moveTask, newEvent, newTask, useTaskColor, useTasks } from '@/data/tasks'
import { addDays, addMonths, diff, fmt, fmtLong, fmtMonth, fmtTime, monthGrid, nextYearly, range, relDay, startOfWeek, today, type Day } from '@/lib/dates'
import { eventsBetween } from '@/lib/events'
import { Btn, Card, cx, Empty, Page, Stepper, Tabs, tint, useDebounced } from '@/ui/kit'
import { Timeline, useOpen } from './Today'
type View = 'day' | 'week' | 'month' | 'agenda'
export function Calendar() {
  const p = useProfile(), [q, set] = useSearchParams(), day = q.get('day') ?? today(), view = (q.get('view') as View) ?? 'month', go = (d: Day, v: View = view) => set({ day: d, view: v }), [find, setFind] = useState(''); useOpen('events', (e) => newEvent({}, e))
  const week = startOfWeek(day, p.week_starts_on), step = (n: number) => go(view === 'month' ? addMonths(day, n) : addDays(day, n * (view === 'day' ? 1 : 7))), label = view === 'month' ? fmtMonth(day) : view === 'day' ? fmtLong(day) : `${fmt(week)} to ${fmt(addDays(week, 6))}`
  return <Page title="Calendar" className="cal-page" tables={['events', 'tasks', 'task_series', 'time_blocks', 'projects', 'categories', 'reminders']} action={<><Tabs label="View" value={view} onChange={(v) => go(day, v)} options={[['day', 'Day'], ['week', 'Week'], ['month', 'Month'], ['agenda', 'Agenda']]} /><Btn kind="main" onClick={() => newEvent({ starts_on: day, ends_on: day })}><Plus size={16} />Event</Btn></>}>
    <div className="cal-bar"><Stepper label={view === 'month' ? 'month' : view === 'day' ? 'day' : 'week'} onPrev={() => step(-1)} onNext={() => step(1)} onToday={() => go(today())}>{label}</Stepper><input type="search" aria-label="Search events" placeholder="Search events" value={find} onChange={(e) => setFind(e.target.value)} /></div>
    {find.trim() ? <Found q={find} go={go} /> : view === 'month' ? <Month day={day} go={go} /> : view === 'week' ? <Week from={week} go={go} /> : view === 'day' ? <div className="day-grid"><DayList day={day} /><Timeline day={day} /></div> : <div className="agenda">{range(week, 7).map((d) => <DayList key={d} day={d} />)}<WeekPlan week={startOfWeek(day)} /></div>}
    {view === 'month' && !find.trim() && <div className="cols-2"><Countdowns /><Birthdays /></div>}
  </Page>
}
function useDays(from: Day, to: Day) {
  const ev = useRows('events'), tasks = useTasks(from, to), color = useTaskColor()
  return useMemo(() => { const m = new Map<Day, { id: string; title: string; color: string; time: string | null; done?: boolean; task?: boolean; open: () => void; cont?: boolean }[]>(); for (let d = from; d <= to; d = addDays(d, 1)) m.set(d, [])
    for (const o of eventsBetween(ev, from, to)) for (let d = o.start < from ? from : o.start; d <= o.end && d <= to; d = addDays(d, 1)) m.get(d)!.push({ id: o.ev.id + d, title: o.ev.title, color: o.ev.color, time: o.ev.all_day || d !== o.start ? null : o.ev.start_time, cont: d !== o.start, open: () => newEvent({}, o.ev) })
    for (const t of tasks) m.get(t.due_date!)?.push({ id: t.id, title: t.title, color: color(t), time: t.due_time, task: true, done: t.status === 'done', open: () => editTask(t) }); return m }, [ev, tasks, from, to])
}
function Month({ day, go }: { day: Day; go: (d: Day, v?: View) => void }) {
  const p = useProfile(), grid = monthGrid(day, p.week_starts_on), days = useDays(grid[0], grid[grid.length - 1]), tasks = useTasks(grid[0], grid[grid.length - 1]), [over, setOver] = useState('')
  return <><div className="month" role="group" aria-label={fmtMonth(day)}>{grid.slice(0, 7).map((d) => <span key={d} className="dow">{fmt(d, { weekday: 'short' })}</span>)}{grid.map((d) => { const l = days.get(d)!; return <div key={d} className={cx('mday', d.slice(0, 7) !== day.slice(0, 7) && 'out', d === today() && 'now', d === day && 'sel', d === over && 'over')} onDragOver={(e) => { e.preventDefault(); setOver(d) }} onDragLeave={() => setOver('')} onDrop={(e) => { setOver(''); const t = tasks.find((x) => x.id === e.dataTransfer.getData('text/task')); if (t && t.due_date !== d) void moveTask(t, d).catch(() => {}) }}>
    <button type="button" className="mnum" aria-label={`${fmtLong(d)}, ${l.length} item${l.length === 1 ? '' : 's'}`} onClick={() => go(d, matchMedia('(max-width: 760px)').matches ? 'month' : 'day')}>{+d.slice(8)}</button>{l.slice(0, 3).map((x) => <button type="button" key={x.id} draggable={x.task} onDragStart={(e) => e.dataTransfer.setData('text/task', x.id)} className={cx('mitem', x.task && 'task-item', x.done && 'done')} style={tint(x.color)} onClick={x.open}>{x.time && <time>{fmtTime(x.time)}</time>}{x.title}</button>)}{l.length > 3 && <button type="button" className="more" onClick={() => go(d, 'day')}>{l.length - 3} more</button>}<span className="mdots" aria-hidden="true">{l.slice(0, 4).map((x) => <i key={x.id} style={tint(x.color)} />)}</span></div> })}</div>
    <div className="only-sm sel-day"><DayList day={day} /></div></>
}
function Week({ from, go }: { from: Day; go: (d: Day, v?: View) => void }) {
  const days = useDays(from, addDays(from, 6)), blocks = useRows('time_blocks')
  return <div className="week">{range(from, 7).map((d) => <section key={d} className={cx(d === today() && 'now')}><button type="button" className="whead" onClick={() => go(d, 'day')}><span>{fmt(d, { weekday: 'short' })}</span><b>{+d.slice(8)}</b></button>{days.get(d)!.map((x) => <button type="button" key={x.id} className={cx('witem', x.task && 'task-item', x.done && 'done')} style={tint(x.color)} onClick={x.open}>{x.time && <time>{fmtTime(x.time)}</time>}<span>{x.title}</span></button>)}{blocks.filter((b) => b.day === d).sort((a, b) => a.start_min - b.start_min).map((b) => <span key={b.id} className="witem block" style={tint(b.color)}><time>{fmtTime(b.start_min)}</time><span>{b.title}</span></span>)}<button type="button" className="wadd" aria-label={`Add event on ${fmtLong(d)}`} onClick={() => newEvent({ starts_on: d, ends_on: d })}><Plus size={14} /></button></section>)}</div>
}
function DayList({ day }: { day: Day }) {
  const l = useDays(day, day).get(day)!
  return <Card color="blue" title={fmtLong(day)} className={cx('day-list', day === today() && 'now')} action={<><Btn className="sm" onClick={() => newTask({ due_date: day })}>Task</Btn><Btn className="sm" onClick={() => newEvent({ starts_on: day, ends_on: day })}>Event</Btn></>}>{l.length ? <ul className="rows">{l.map((x) => <li key={x.id}><button type="button" className={cx('row-btn', x.done && 'done')} style={tint(x.color)} onClick={x.open}><i className="rule" /><span><b>{x.title}</b><small>{x.time ? fmtTime(x.time) : x.task ? 'Any time' : 'All day'}{x.task ? ', task' : ''}</small></span></button></li>)}</ul> : <p className="muted small">Free.</p>}</Card>
}
function WeekPlan({ week }: { week: Day }) {
  const r = useRows('weekly_reviews').find((x) => x.week_start === week), [v, setV] = useState<string | null>(null), save = useDebounced((intention: string) => void db.upsert('weekly_reviews', { week_start: week, intention }, ['week_start']).catch(() => {}), 700)
  return <Card shape="note" color="yellow" title="Intention for the week"><textarea className="hand" rows={3} aria-label="Weekly intention" placeholder="This week I want to feel…" value={v ?? r?.intention ?? ''} onChange={(e) => { setV(e.target.value); save(e.target.value) }} /></Card>
}
function Found({ q, go }: { q: string; go: (d: Day, v?: View) => void }) {
  const w = q.toLowerCase().trim(), l = useRows('events').filter((e) => `${e.title} ${e.description} ${e.location}`.toLowerCase().includes(w)).sort((a, b) => b.starts_on.localeCompare(a.starts_on))
  return l.length ? <Card color="blue" title={`${l.length} event${l.length === 1 ? '' : 's'}`}><ul className="rows">{l.map((e) => <li key={e.id}><button type="button" className="row-btn" style={tint(e.color)} onClick={() => { go(e.starts_on, 'day'); newEvent({}, e) }}><i className="rule" /><span><b>{e.title}</b><small>{fmt(e.starts_on, { day: 'numeric', month: 'long', year: 'numeric' })}{e.location ? `, ${e.location}` : ''}</small></span></button></li>)}</ul></Card> : <Empty art="calendar" title="No events match" text="Try a word from the title, the place or the notes." />
}
const nextOf = (e: { yearly: boolean; starts_on: Day }) => (e.yearly ? nextYearly(e.starts_on, today()) : e.starts_on)
function Countdowns() {
  const l = useRows('events').filter((e) => e.countdown || e.kind === 'important').map((e) => ({ e, d: nextOf(e) })).filter((x) => x.d >= today()).sort((a, b) => a.d.localeCompare(b.d))
  return <Card shape="ticket" color="lilac" art="star" title="Countdowns and important dates" action={<Btn className="sm" onClick={() => newEvent({ kind: 'important', countdown: true, all_day: true })}>Add</Btn>}>{l.length ? <ul className="rows">{l.slice(0, 6).map(({ e, d }) => <li key={e.id}><button type="button" className="row-btn" style={tint(e.color)} onClick={() => newEvent({}, e)}><b className="digits sm">{diff(d, today())}</b><span><b>{e.title}</b><small>{relDay(d)}</small></span></button></li>)}</ul> : <p className="muted small">Trips, launches, first days. Mark an event with a countdown and it lands here.</p>}</Card>
}
function Birthdays() {
  const l = useRows('events').filter((e) => e.kind === 'birthday').map((e) => ({ e, d: nextOf(e) })).sort((a, b) => a.d.localeCompare(b.d))
  return <Card color="pink" art="heart" title="Birthdays" action={<Btn className="sm" onClick={() => newEvent({ kind: 'birthday', color: 'pink' }, undefined)}>Add</Btn>}>{l.length ? <ul className="rows">{l.slice(0, 6).map(({ e, d }) => <li key={e.id}><button type="button" className="row-btn" style={tint(e.color)} onClick={() => newEvent({}, e)}><i className="rule" /><span><b>{e.title}</b><small>{fmt(d, { day: 'numeric', month: 'long' })}{+e.starts_on.slice(0, 4) < +d.slice(0, 4) - 1 ? `, turns ${+d.slice(0, 4) - +e.starts_on.slice(0, 4)}` : ''}</small></span><em className="days-left">{diff(d, today()) || 'today'}{diff(d, today()) ? 'd' : ''}</em></button></li>)}</ul> : <p className="muted small">Never miss one again. Birthdays repeat every year.</p>}</Card>
}
