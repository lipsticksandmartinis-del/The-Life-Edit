/** Calendar, upcoming and deadlines: the right rail on wide screens, ordinary widgets on small ones. */
import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { useProfile } from '@/auth/session'
import { useRows } from '@/data/db'
import { newEvent } from '@/data/tasks'
import { addDays, addMonths, diff, fmt, fmtMonth, fmtTime, monthGrid, monthOf, relDay, today, type Day } from '@/lib/dates'
import { deadlines, eventsBetween } from '@/lib/events'
import { tasksBetween } from '@/lib/recurrence'
import { Card, cx, IconBtn, mark, Stepper, tint } from '@/ui/kit'
export function MiniCal({ day, onPick }: { day?: Day; onPick?: (d: Day) => void }) {
  const p = useProfile(), go = useNavigate(), t = today(), [m, setM] = useState(monthOf(day ?? t)), grid = monthGrid(m, p.week_starts_on), tasks = useRows('tasks'), series = useRows('task_series'), events = useRows('events')
  const busy = useMemo(() => { const a = grid[0], b = grid[grid.length - 1], x = new Map<Day, string[]>(), add = (d: Day, c: string) => { const l = x.get(d) ?? []; if (!l.includes(c) && l.length < 3) x.set(d, [...l, c]) }; for (const o of eventsBetween(events, a, b)) for (let d = o.start < a ? a : o.start; d <= o.end && d <= b; d = addDays(d, 1)) add(d, o.ev.color); for (const k of tasksBetween(tasks, series, a, b)) if (k.status !== 'done') add(k.due_date!, 'green'); return x }, [m, tasks, series, events, p.week_starts_on])
  const pick = onPick ?? ((d: Day) => void go(`/agenda/today?day=${d}`))
  return <Card shape="window" color="blue" art="calendar" title="Calendar" className="w-cal"><Stepper label="month" onPrev={() => setM(addMonths(m, -1))} onNext={() => setM(addMonths(m, 1))}>{fmtMonth(m)}</Stepper><div className="minical">{grid.slice(0, 7).map((d) => <span key={d}>{fmt(d, { weekday: 'narrow' })}</span>)}{grid.map((d) => <button type="button" key={d} className={cx(d.slice(0, 7) !== m.slice(0, 7) && 'out', d === t && 'now', d === day && 'sel')} aria-current={d === t ? 'date' : undefined} aria-label={`${fmt(d, { day: 'numeric', month: 'long' })}${busy.has(d) ? ', has plans' : ''}`} onClick={() => pick(d)}>{+d.slice(8)}<i>{busy.get(d)?.map((c) => <b key={c} style={{ background: mark(c) }} />)}</i></button>)}</div></Card>
}
export function Upcoming() {
  const ev = useRows('events'), go = useNavigate(), t = today(), list = eventsBetween(ev, t, addDays(t, 60)).slice(0, 5)
  return <Card color="milk" art="clock" title="Upcoming" className="w-up" action={<IconBtn className="sm" label="Add event" onClick={() => newEvent()}><Plus size={15} /></IconBtn>}>{list.length ? <ul className="rows">{list.map((o) => <li key={o.ev.id + o.start}><button type="button" className="row-btn" style={tint(o.ev.color)} onClick={() => void go(`/agenda/calendar?day=${o.start}&open=${o.ev.id}`)}><i className="rule" /><span><b>{o.ev.title}</b><small>{relDay(o.start < t ? t : o.start)}{o.ev.all_day ? '' : `, ${fmtTime(o.ev.start_time!)}`}</small></span></button></li>)}</ul> : <p className="muted small">No events in the next 60 days. Add one and it will show up here.</p>}</Card>
}
export function Deadlines() {
  const tasks = useRows('tasks'), projects = useRows('projects'), goals = useRows('goals'), go = useNavigate(), t = today(), list = deadlines(tasks, projects, goals, t).slice(0, 5)
  return <Card color="milk" art="gavel" title="Deadlines" className="w-dead">{list.length ? <ul className="rows">{list.map((d) => { const n = diff(d.day, t); return <li key={d.id}><button type="button" className="row-btn" style={tint(d.color)} onClick={() => void go(d.to)}><i className="rule" /><span><b>{d.title}</b><small>{d.what}, {fmt(d.day)}</small></span><em className={cx('days-left', n <= 2 && 'hot')}>{n === 0 ? 'today' : `${n}d`}</em></button></li> })}</ul> : <p className="muted small">Projects, goals and high-priority tasks with a date appear here.</p>}</Card>
}
