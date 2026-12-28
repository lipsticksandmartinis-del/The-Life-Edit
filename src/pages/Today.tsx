import { Plus } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useProfile } from '@/auth/session'
import { db, peek, useRows } from '@/data/db'
import { editSeries, editTask, newBlock, newEvent, newTask, patchTask, useOverdue, useTasks } from '@/data/tasks'
import type { Row, Table, Task } from '@/data/types'
import { addDays, dur, fmtLong, fmtTime, toMin, today, type Day } from '@/lib/dates'
import { eventsBetween } from '@/lib/events'
import { between, columns, pct } from '@/lib/layout'
import { Bar, Btn, Card, cx, Empty, IconBtn, Page, Stepper, tint } from '@/ui/kit'
import { nextSort } from '@/ui/editor'
import { arrayMove, Arrows, SortList } from '@/ui/sort'
import { Priorities } from './Home'
import { TaskRow } from './TaskRow'

/** Opens the record named in the URL once it has loaded (used by search and links). */
export function useOpen<T extends Table>(t: T, open: (r: Row<T>) => void, param = 'open') {
  const [q, set] = useSearchParams(), id = q.get(param), r = useRows(t).find((x) => (x as { id: string }).id === id)
  useEffect(() => { if (r) { open(r); set((p) => { p.delete(param); return p }, { replace: true }) } }, [id, !!r])
}
export function useAdd(f: () => void, param = 'add') { const [q, set] = useSearchParams(), v = q.get(param); useEffect(() => { if (v) { f(); set((p) => { p.delete(param); return p }, { replace: true }) } }, [v]) }
export async function reorder(list: Task[], i: number) {
  // Computed occurrences have no stored position yet, so give neighbours real ones first.
  const next = await Promise.all(list.map(async (t, k) => (t.sort >= 1e8 && k !== i ? patchTask(t, { sort: k }) : t))); await patchTask(next[i], { sort: between(next[i - 1]?.sort, next[i + 1]?.sort) })
}
export function Today() {
  const [q, set] = useSearchParams(), day = /^\d{4}-\d\d-\d\d$/.test(q.get('day') ?? '') ? q.get('day')! : today(), setDay = (d: Day) => set(d === today() ? {} : { day: d }), tasks = useTasks(day, day), open = tasks.filter((t) => t.status !== 'done'), done = tasks.filter((t) => t.status === 'done'), late = useOverdue(day), undated = useRows('tasks').filter((t) => !t.due_date && !t.skipped && t.status !== 'done' && !t.project_id && !t.goal_id), [quick, setQuick] = useState(''), v = pct(done.length, tasks.length)
  useOpen('tasks', editTask); useOpen('task_series', editSeries, 'series')
  const add = async () => { const title = quick.trim(); if (!title) return; setQuick(''); await db.insert('tasks', { title: title.slice(0, 300), due_date: day, sort: nextSort('tasks') }).catch(() => setQuick(title)) }, move = (l: Task[], i: number) => void reorder(l, i).catch(() => {})
  return <Page title={day === today() ? 'Today' : fmtLong(day).split(',')[0]} note={fmtLong(day)} tables={['tasks', 'task_series', 'daily_priorities', 'time_blocks', 'events', 'projects', 'categories']} action={<><Stepper label="day" onPrev={() => setDay(addDays(day, -1))} onNext={() => setDay(addDays(day, 1))} onToday={day === today() ? undefined : () => setDay(today())}><input type="date" className="date-inline" aria-label="Go to date" value={day} onChange={(e) => e.target.value && setDay(e.target.value)} /></Stepper><Btn kind="main" onClick={() => newTask({ due_date: day })}><Plus size={16} />Task</Btn></>}>
    <div className="day-grid"><div className="stack"><Priorities day={day} />
      <Card shape="window" color="green" art="pen" title="To do" action={tasks.length > 0 && <span className="small">{done.length} of {tasks.length} done, {v}%</span>}>
        {tasks.length > 0 && <Bar value={v} label="Tasks done" />}
        <form className="quick-line" onSubmit={(e) => { e.preventDefault(); void add() }}><label className="vh" htmlFor="qt">New task</label><input id="qt" placeholder="Add a task and press Enter" maxLength={300} value={quick} onChange={(e) => setQuick(e.target.value)} /></form>
        {late.length > 0 && <details className="late-list" open><summary>From earlier ({late.length})</summary>{late.map((t) => <TaskRow key={t.id} t={t} showDay />)}</details>}
        {tasks.length ? <SortList items={open} onMove={move} render={(t, h) => { const i = open.findIndex((x) => x.id === t.id); return <div className="with-arrows"><TaskRow t={t} day={day} handle={h} /><Arrows i={i} n={open.length} what={t.title} move={(to) => move(arrayMove(open, i, to), to)} /></div> }} /> : <Empty small art="pen" title="Nothing on the list" text="Add what matters. Leave the rest." />}
        {done.length > 0 && <details className="done-list"><summary>Done ({done.length})</summary>{done.map((t) => <TaskRow key={t.id} t={t} day={day} />)}</details>}
      </Card>
      {undated.length > 0 && <Card color="milk" art="folder" title="No date yet">{undated.map((t) => <TaskRow key={t.id} t={t} />)}</Card>}</div>
      <Timeline day={day} /></div></Page>
}
const PX = 0.9
export function Timeline({ day }: { day: Day }) {
  const p = useProfile(), blocks = useRows('time_blocks').filter((b) => b.day === day), tasks = useRows('tasks'), ev = eventsBetween(useRows('events'), day, day), box = useRef<HTMLDivElement>(null), [drag, setDrag] = useState<{ id: string; dy: number; edge: boolean } | null>(null), moved = useRef(false), now = new Date(), nowMin = now.getHours() * 60 + now.getMinutes()
  useEffect(() => { box.current?.scrollTo({ top: Math.max(0, (day === today() ? Math.min(nowMin - 60, p.day_starts_at * 60 + 120) : p.day_starts_at * 60) * PX) }) }, [day])
  const items = useMemo(() => columns([...blocks.map((b) => ({ id: b.id, start: b.start_min, end: b.end_min, title: b.title, color: b.color, b })), ...ev.filter((o) => !o.ev.all_day).map((o) => { const s = o.start < day ? 0 : toMin(o.ev.start_time!), e = o.end > day ? 1440 : o.ev.end_time ? toMin(o.ev.end_time) : s + 60; return { id: o.ev.id + o.start, start: s, end: Math.min(1440, Math.max(e, s + 15)), title: o.ev.title, color: o.ev.color, b: null, ev: o.ev } })]), [blocks, ev])
  const snap = (dy: number) => Math.round(dy / PX / 15) * 15, all = ev.filter((o) => o.ev.all_day)
  const begin = (e: React.PointerEvent, id: string, edge: boolean) => {
    if (e.pointerType === 'touch' && !edge) return // let touch scroll; tapping opens the editor
    e.preventDefault(); e.stopPropagation(); const y0 = e.clientY; moved.current = false; const b = peek('time_blocks').find((x) => x.id === id)!
    const mv = (x: PointerEvent) => { const dy = snap(x.clientY - y0); if (dy) moved.current = true; setDrag({ id, dy, edge }) }, up = (x: PointerEvent) => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); const dy = snap(x.clientY - y0); setDrag(null); if (!dy) return; const len = b.end_min - b.start_min, s = Math.max(0, Math.min(1440 - len, b.start_min + dy)); void db.update('time_blocks', id, edge ? { end_min: Math.min(1440, Math.max(b.start_min + 15, b.end_min + dy)) } : { start_min: s, end_min: s + len }).catch(() => {}); setTimeout(() => { moved.current = false }) }
    addEventListener('pointermove', mv); addEventListener('pointerup', up)
  }
  const openB = (b: Row<'time_blocks'>) => newBlock({ day: b.day, title: b.title, color: b.color, task_id: b.task_id }, b), nudge = (e: React.KeyboardEvent, b: Row<'time_blocks'>) => { const d = e.key === 'ArrowDown' ? 15 : e.key === 'ArrowUp' ? -15 : 0; if (!d || !e.altKey) return; e.preventDefault(); if (e.shiftKey) { const x = b.end_min + d; if (x > b.start_min && x <= 1440) void db.update('time_blocks', b.id, { end_min: x }).catch(() => {}) } else if (b.start_min + d >= 0 && b.end_min + d <= 1440) void db.update('time_blocks', b.id, { start_min: b.start_min + d, end_min: b.end_min + d }).catch(() => {}) }
  const clash = items.filter((i) => i.overlaps && i.b).length
  return <Card shape="window" color="blue" art="clock" title="Time blocks" className="timeline" action={<IconBtn className="sm" label="Add time block" onClick={() => newBlock({ day, start_min: day === today() ? Math.min(1380, Math.ceil((nowMin + 1) / 30) * 30) : p.day_starts_at * 60 + 120 })}><Plus size={15} /></IconBtn>}>
    {all.length > 0 && <div className="allday">{all.map((o) => <button type="button" key={o.ev.id} style={tint(o.ev.color)} onClick={() => newEvent({}, o.ev)}>{o.ev.title}</button>)}</div>}
    {clash > 0 && <p className="clash" role="status">Some of these overlap. They are shown side by side.</p>}
    <div className="tl" ref={box}><div className="tl-in" style={{ height: 1440 * PX }}>
      {Array.from({ length: 24 }, (_, h) => <button type="button" key={h} className="tl-hour" style={{ top: h * 60 * PX, height: 60 * PX }} aria-label={`Add a block at ${fmtTime(h * 60)}`} onClick={(e) => { const half = e.nativeEvent.offsetY > 30 * PX && e.detail ? 30 : 0; newBlock({ day, start_min: h * 60 + half }) }}><span>{fmtTime(h * 60)}</span></button>)}
      {items.map((i) => { const d = drag?.id === i.id ? drag : null, len = i.end - i.start, top = d && !d.edge ? Math.max(0, Math.min(1440 - len, i.start + d.dy)) : i.start, h = d?.edge ? Math.max(15, len + d.dy) : len, t = tasks.find((x) => x.id === i.b?.task_id)
        return <div key={i.id} className={cx('tl-item', h < 40 && 'short', d && 'dragging', !i.b && 'event', t?.status === 'done' && 'done')} style={{ ...tint(i.color), top: top * PX, height: h * PX - 2, left: `calc(68px + (100% - 74px) * ${i.col / i.cols})`, width: `calc((100% - 74px) / ${i.cols} - 3px)` }} onPointerDown={(e) => i.b && e.button === 0 && begin(e, i.id, false)}><button type="button" title={i.b ? 'Drag to move. Alt and arrow keys also move; add Shift to resize.' : undefined} onKeyDown={(e) => i.b && nudge(e, i.b)} onClick={() => { if (moved.current) return; if (i.b) openB(i.b); else newEvent({}, (i as unknown as { ev: Row<'events'> }).ev) }}><b>{i.title}</b><small>{fmtTime(top)} to {fmtTime((top + h) % 1440)}, {dur(h)}{i.overlaps ? ', overlaps' : ''}</small></button>{i.b && <span className="tl-edge" onPointerDown={(e) => begin(e, i.id, true)} />}</div> })}
      {day === today() && <i className="tl-now" style={{ top: nowMin * PX }} />}
    </div></div></Card>
}
