import { Check, Pencil, Plus, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { saveProfile, useProfile } from '@/auth/session'
import { archetype } from '@/config/archetypes'
import { ArcArt } from '@/journal/pickers'
import { core, railed, widgets, withNew } from '@/config/widgets'
import { db, useRows } from '@/data/db'
import { newBlock, newEvent, newTask, setPriority, toggleTask, useOverdue, useTasks } from '@/data/tasks'
import type { Row } from '@/data/types'
import { diff, fmt, fmtLong, fmtTime, nextYearly, relDay, today } from '@/lib/dates'
import { eventsBetween } from '@/lib/events'
import { isScheduled, streak } from '@/lib/habits'
import { fillRows, pct, progressOf } from '@/lib/layout'
import { MiniJournal } from '@/journal/Journal'
import { newEntry } from '@/shell/Shell'
import { Deadlines, MiniCal, Upcoming } from '@/shell/rail'
import { Bar, Btn, Card, ColorPick, cx, Empty, IconBtn, Ready, Ring, Tick, tint, useDebounced } from '@/ui/kit'
import { nextSort } from '@/ui/editor'
import { PremiumBanner } from '@/premium/Premium'
import { Pixel, type Art } from '@/ui/pixel'
import { arrayMove, Arrows, SortList } from '@/ui/sort'
import { TaskRow } from './TaskRow'
import { MoodFace, moodWords } from '@/ui/MoodFace'
import { Adopt, readyForCompany } from '@/shell/Companion'
import { MonthlyEdit, PlotTwist, Shortcuts } from './Discover'
import { questsFor } from './Quests'

const all: Record<string, React.ComponentType> = { priorities: Priorities, progress: Progress, mood: Mood, twist: PlotTwist, shortcuts: Shortcuts, edit: MonthlyEdit, todo: Todo, schedule: Schedule, countdown: Countdown, habits: HabitsW, goals: GoalsW, quest: Quest, notes: Notes, journal: JournalW, notebooks: Notebooks, calendar: MiniCal, upcoming: Upcoming, deadlines: Deadlines }
export function Home() {
  const p = useProfile(), h = new Date().getHours(), a = archetype(p.archetype), [editing, setEditing] = useState(false), [first] = p.preferred_name.split(' ')
  const prefs = useMemo(() => withNew(p.widgets), [p.widgets]), inGrid = prefs.filter((w) => w.on && !railed.includes(w.id)).map((w) => w.id), wide = fillRows(inGrid.map((id) => widgets.find((x) => x.id === id)!.w)), plain = prefs.every((w) => w.on === core.includes(w.id)), save = (w: typeof prefs) => void saveProfile(p, { widgets: w }).catch(() => {})
  return <div className="page home"><header className="hello"><Link to="/personalize" className="hello-journal" aria-label="Customize your journal"><MiniJournal look={p} /></Link><div><p className="hello-date">{fmtLong(today())}</p><h1>Good {h < 5 ? 'night' : h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening'}{first ? `, ${first}` : ''}</h1>{p.manifestation ? <p className="hand">{p.manifestation}</p> : <Link to="/personalize">Write your manifestation for the year</Link>}</div>
    <div className="hello-side">{a && <Link to="/blueprint/archetype" className="arc-badge" style={{ '--a': a.palette[0], '--b': a.palette[1] } as React.CSSProperties}><ArcArt a={a} size={30} /><span>Currently: <b>{a.title}</b><small>{a.greeting}</small></span></Link>}<Btn className="sm" kind={editing ? 'main' : 'soft'} onClick={() => setEditing(!editing)}>{editing ? <><Check size={15} />Done</> : <><Pencil size={14} />Edit home</>}</Btn></div></header>
    <Ready tables={['profiles', 'tasks', 'task_series', 'daily_priorities', 'habits', 'habit_logs', 'habit_pauses', 'goals', 'milestones', 'events', 'time_blocks', 'wellbeing_days', 'sticky_notes', 'quests', 'journal_entries']}>
      <Nudge />
      {editing ? <Card title="Choose and order your widgets" className="w-edit"><SortList items={prefs} onMove={save} render={(w, handle) => { const m = widgets.find((x) => x.id === w.id)!, i = prefs.findIndex((x) => x.id === w.id); return <div className="charm-row">{handle}<Tick on={w.on} label={`Show ${m.name}`} onChange={(on) => save(prefs.map((x) => (x.id === w.id ? { ...x, on } : x)))} /><Pixel name={m.art} size={18} /><span>{m.name}</span><Arrows i={i} n={prefs.length} what={m.name} move={(to) => save(arrayMove(prefs, i, to))} /></div> }} /></Card>
        : <div className="grid">{prefs.filter((w) => w.on).map((w) => { const W = all[w.id], r = railed.includes(w.id); return <div key={w.id} className={cx('cell', r && 'in-rail')} style={{ '--w': r ? 4 : wide[inGrid.indexOf(w.id)] } as React.CSSProperties}><W /></div> })}{!prefs.some((w) => w.on) && <Empty art="folder" title="A blank page" text="All your widgets are hidden." action={<Btn kind="main" onClick={() => setEditing(true)}>Choose widgets</Btn>} />}</div>}
      {plain && !editing && <p className="home-more muted">Habits, goals, notes and more can live here too. <button type="button" className="link" onClick={() => setEditing(true)}>Choose widgets</button></p>}
    </Ready></div>
}
/** At most one invitation at a time, decided when Home opens so nothing moves while it is in use. */
function Nudge() { const p = useProfile(), [company] = useState(() => readyForCompany(p)); return company ? <Adopt /> : <PremiumBanner /> }
const add = (label: string, f: () => void) => <IconBtn className="sm" label={label} onClick={f}><Plus size={15} /></IconBtn>
export function Priorities({ day = today() }: { day?: string }) {
  const pri = useRows('daily_priorities').filter((p) => p.day === day), tasks = useRows('tasks'), pool = useTasks(day, day).filter((t) => t.status !== 'done' && !pri.some((p) => p.task_id === t.id)), [pick, setPick] = useState<number | null>(null), [name, setName] = useState('')
  const create = async (slot: number) => { const title = name.trim(); if (!title) return; try { const t = await db.insert('tasks', { title: title.slice(0, 300), due_date: day, sort: nextSort('tasks') }); await setPriority(t, day, slot); setPick(null); setName('') } catch { /* toast offers retry */ } }
  return <Card shape="ticket" color="pink" art="crown" title="Top three"><ol className="top3">{[1, 2, 3].map((slot) => { const t = tasks.find((x) => x.id === pri.find((p) => p.slot === slot)?.task_id), row = pri.find((p) => p.slot === slot)
    if (t) return <li key={slot} className={cx(t.status === 'done' && 'done')}><b>{slot}</b><span>{t.title}</span><Tick color="pink" on={t.status === 'done'} label={`Complete ${t.title}`} onChange={() => void toggleTask(t)} /><IconBtn className="sm" label={`Remove ${t.title} from top three`} onClick={() => void db.remove('daily_priorities', row!.id).catch(() => {})}><X size={13} /></IconBtn></li>
    if (pick === slot) return <li key={slot} className="picking"><form onSubmit={(e) => { e.preventDefault(); void create(slot) }}><input autoFocus aria-label={`Priority ${slot}`} placeholder="Type a new task, or pick one" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && setPick(null)} /></form>{pool.length > 0 && <div className="pool">{pool.slice(0, 6).map((x) => <button type="button" key={x.id} onClick={() => { setPick(null); void setPriority(x, day, slot).catch(() => {}) }}>{x.title}</button>)}</div>}</li>
    return <li key={slot}><b>{slot}</b><button type="button" className="ghost" onClick={() => { setPick(slot); setName('') }}>Choose a priority</button></li> })}</ol></Card>
}
function Progress() {
  const t = useTasks(today(), today()), done = t.filter((x) => x.status === 'done').length, v = pct(done, t.length)
  return <Card color="green" art="star" title="Today" className="center"><Ring value={v} size={112} label="Tasks done today">{t.length ? <><b>{v}%</b><small>{done} of {t.length}</small></> : <Pixel name="cup" size={38} />}</Ring><p className="muted small">{!t.length ? 'Nothing planned yet.' : v === 100 ? 'All done. Enjoy it.' : `${t.length - done} still open`}</p></Card>
}
const faces = moodWords, power = ['Empty', 'Tired', 'Steady', 'Charged', 'Buzzing']
export const energyWords = power
export { MoodFace, moodWords }
export function Mood({ day = today() }: { day?: string }) {
  const r = useRows('wellbeing_days').find((x) => x.day === day), put = (x: Partial<Row<'wellbeing_days'>>) => void db.upsert('wellbeing_days', { day, ...x }, ['day']).catch(() => {})
  return <Card color="peach" art="smile" title="How are you?"><div className="moods" role="radiogroup" aria-label="Mood">{faces.map((f, i) => <button type="button" key={f} role="radio" aria-checked={r?.mood === i + 1} aria-label={f} title={f} onClick={() => put({ mood: r?.mood === i + 1 ? null : i + 1 })}><MoodFace n={i + 1} /></button>)}</div><div className="energy" role="radiogroup" aria-label="Energy">{power.map((f, i) => <button type="button" key={f} role="radio" aria-checked={r?.energy === i + 1} aria-label={f} title={f} className={cx((r?.energy ?? 0) > i && 'on')} onClick={() => put({ energy: r?.energy === i + 1 ? null : i + 1 })} />)}</div><p className="muted small">{r?.mood || r?.energy ? [r.mood && `Feeling ${faces[r.mood - 1].toLowerCase()}`, r.energy && `energy ${power[r.energy - 1].toLowerCase()}`].filter(Boolean).join(', ') : 'Tap a face, then fill the battery.'}</p>{r?.mood != null && r.mood <= 2 && day === today() && <Link to="/agenda/bad-day" className="small">Try the bad day reset</Link>}</Card>
}
function Todo() {
  const d = today(), t = useTasks(d, d), late = useOverdue(d), go = useNavigate(), list = [...t].sort((a, b) => +(a.status === 'done') - +(b.status === 'done'))
  return <Card shape="window" color="green" art="pen" title="To do" action={add('Add task', () => newTask())}>{list.length ? <div className="tasks">{list.slice(0, 7).map((x) => <TaskRow key={x.id} t={x} day={d} bare />)}{list.length > 7 && <Link to="/agenda/today">{list.length - 7} more</Link>}</div> : <Empty small art="pen" title="A clear day so far" action={<Btn className="sm" onClick={() => newTask()}>Add a task</Btn>} />}{late.length > 0 && <button type="button" className="late" onClick={() => void go('/agenda/today')}>{late.length} from earlier {late.length === 1 ? 'is' : 'are'} still open</button>}</Card>
}
function Schedule() {
  const d = today(), blocks = useRows('time_blocks').filter((b) => b.day === d), ev = eventsBetween(useRows('events'), d, d), now = new Date().getHours() * 60 + new Date().getMinutes()
  const list = [...blocks.map((b) => ({ id: b.id, s: b.start_min, e: b.end_min, title: b.title, color: b.color, open: () => newBlock({ day: b.day, title: b.title, color: b.color, task_id: b.task_id }, b) })), ...ev.map((o) => ({ id: o.ev.id, s: o.ev.all_day || o.start < d ? -1 : +o.ev.start_time!.slice(0, 2) * 60 + +o.ev.start_time!.slice(3, 5), e: null as number | null, title: o.ev.title, color: o.ev.color, open: () => newEvent({}, o.ev) }))].sort((a, b) => a.s - b.s)
  return <Card color="blue" art="clock" title="Schedule" action={add('Add time block', () => newBlock({ day: d, start_min: Math.min(1380, Math.ceil((now + 1) / 30) * 30) }))}>{list.length ? <ul className="sched">{list.slice(0, 7).map((x) => <li key={x.id} style={tint(x.color)} className={cx(x.s <= now && (x.e ?? x.s + 60) > now && x.s >= 0 && 'now', (x.e ?? (x.s < 0 ? 1440 : x.s + 60)) <= now && 'past')}><time>{x.s < 0 ? 'All day' : fmtTime(x.s)}</time><button type="button" onClick={x.open}>{x.title}</button></li>)}</ul> : <Empty small art="clock" title="Nothing booked" action={<Btn className="sm" onClick={() => newBlock({ day: d, start_min: Math.min(1380, Math.ceil((now + 1) / 30) * 30) })}>Block some time</Btn>} />}</Card>
}
function Countdown() {
  const t = today(), next = useRows('events').filter((e) => e.countdown).map((e) => ({ e, day: e.yearly ? nextYearly(e.starts_on, t) : e.starts_on })).filter((x) => x.day >= t).sort((a, b) => a.day.localeCompare(b.day))[0]
  if (!next) return <Card shape="ticket" color="lilac" art="calendar" title="Countdown"><Empty small art="calendar" title="What are you waiting for?" action={<Btn className="sm" onClick={() => newEvent({ countdown: true, all_day: true })}>Start a countdown</Btn>} /></Card>
  const n = diff(next.day, t); return <Card shape="ticket" color="lilac" art="calendar" title="Countdown" className="center"><button type="button" className="count" onClick={() => newEvent({}, next.e)}><span className="digits">{n}</span><small>{n === 1 ? 'day' : 'days'} until</small><b>{next.e.title}</b><small>{fmt(next.day, { day: 'numeric', month: 'long' })}</small></button></Card>
}
export function useHabitDay(day: string) { const h = useRows('habits'), logs = useRows('habit_logs'), ps = useRows('habit_pauses'); return h.filter((x) => x.status === 'active' && isScheduled(x, ps.filter((q) => q.habit_id === x.id), day)).sort((a, b) => a.sort - b.sort).map((x) => { const mine = logs.filter((l) => l.habit_id === x.id), log = mine.find((l) => l.day === day); return { h: x, log, streak: streak(x, new Set(mine.map((l) => l.day)), ps.filter((q) => q.habit_id === x.id), today()), toggle: () => void (log ? db.remove('habit_logs', log.id) : db.insert('habit_logs', { habit_id: x.id, day })).catch(() => {}) } }) }
function HabitsW() {
  const l = useHabitDay(today()), any = useRows('habits').some((h) => h.status === 'active'), go = useNavigate()
  return <Card color="green" art="flower" title="Habits today" action={<Link to="/agenda/habits" className="small">See grid</Link>}>{l.length ? <div className="habit-tiles">{l.map(({ h, log, streak: s, toggle }) => <button type="button" key={h.id} aria-pressed={!!log} style={tint(h.color)} onClick={toggle}><Pixel name={h.icon as Art} size={28} /><span>{h.name}</span><small>{s ? `${s} day${s > 1 ? 's' : ''}` : 'Start today'}</small></button>)}</div> : <Empty small art="flower" title={any ? 'A rest day' : 'Plant a habit'} text={any ? 'Nothing scheduled today.' : undefined} action={any ? undefined : <Btn className="sm" onClick={() => void go('/agenda/habits?add=1')}>Add a habit</Btn>} />}</Card>
}
function GoalsW() {
  const g = useRows('goals').filter((x) => x.status === 'active' && x.kind !== 'bucket').sort((a, b) => (a.target_date ?? '9').localeCompare(b.target_date ?? '9')), ms = useRows('milestones'), go = useNavigate()
  return <Card color="pink" art="heart" title="Goals" action={<Link to="/blueprint/goals" className="small">All goals</Link>}>{g.length ? <ul className="rows">{g.slice(0, 4).map((x) => { const v = progressOf(x, ms.filter((m) => m.goal_id === x.id)); return <li key={x.id}><Link to={`/blueprint/goals?open=${x.id}`} className="goal-line"><span><b>{x.title}</b><em>{v}%</em></span><Bar value={v} color="pink" label={x.title} /></Link></li> })}</ul> : <Empty small art="heart" title="Give the year a direction" action={<Btn className="sm" onClick={() => void go('/blueprint/goals?add=1')}>Set a goal</Btn>} />}</Card>
}
function Quest() {
  const q = useRows('quests'), p = useProfile(), active = q.filter((x) => x.status === 'active').sort((a, b) => (a.scheduled_on ?? '9').localeCompare(b.scheduled_on ?? '9'))[0], idea = p.show_quest_ideas ? questsFor(p.archetype, q)[0] : undefined
  return <Card shape="folder" color="yellow" art="key" title="Side quest">{active ? <div className="quest"><p className="hand big">{active.title}</p>{active.scheduled_on && <small className="muted">{relDay(active.scheduled_on)}</small>}<Link className="btn plain sm" to={`/memoir/quests?done=${active.id}`}>I did it</Link></div> : idea ? <div className="quest"><p className="hand big">{idea.t}</p><span className="row"><Btn className="sm" kind="main" onClick={() => void db.insert('quests', { title: idea.t, suggestion: idea.id }).catch(() => {})}>Save it</Btn><Btn className="sm" onClick={() => void db.insert('quests', { title: idea.t, suggestion: idea.id, status: 'dismissed' }).catch(() => {})}>Not for me</Btn></span></div> : <Empty small art="key" title="No quest on the go" action={<Link className="btn plain sm" to="/memoir/quests?add=1">Make one up</Link>} />}</Card>
}
function Note({ n }: { n: Row<'sticky_notes'> }) {
  const [v, setV] = useState(n.body), save = useDebounced((body: string) => void db.update('sticky_notes', n.id, { body }).catch(() => {}), 600)
  return <div className="sticky" style={tint(n.color)}><textarea aria-label="Sticky note" maxLength={2000} placeholder="Write here" value={v} onChange={(e) => { setV(e.target.value); save(e.target.value) }} /><footer><ColorPick value={n.color} onChange={(color) => void db.update('sticky_notes', n.id, { color }).catch(() => {})} label="Note colour" /><IconBtn className="sm" label="Delete note" onClick={() => void db.remove('sticky_notes', n.id).catch(() => {})}><X size={13} /></IconBtn></footer></div>
}
function Notes() {
  const l = [...useRows('sticky_notes')].sort((a, b) => a.sort - b.sort), mk = () => void db.insert('sticky_notes', { sort: nextSort('sticky_notes'), color: ['yellow', 'pink', 'blue', 'green'][l.length % 4] }).catch(() => {})
  return <Card className="w-notes" art="folder" title="Sticky notes" color="milk" action={add('Add note', mk)}>{l.length ? <div className="stickies">{l.map((n) => <Note key={n.id} n={n} />)}</div> : <Empty small art="folder" title="Room for a reminder to self" action={<Btn className="sm" onClick={mk}>Add a note</Btn>} />}</Card>
}
function JournalW() {
  const l = [...useRows('journal_entries')].sort((a, b) => b.day.localeCompare(a.day) || b.created_at.localeCompare(a.created_at)).slice(0, 3), go = useNavigate()
  return <Card shape="note" color="yellow" art="letter" title="Recent journal" action={add('New entry', () => void newEntry(go))}>{l.length ? <ul className="rows">{l.map((e) => <li key={e.id}><Link to={`/memoir/journal?open=${e.id}`} className="entry-line"><b>{e.title || ({ gratitude: 'Gratitude', affirmation: 'Affirmation', learning: 'Learning', idea: 'Worth remembering' } as Record<string, string>)[e.kind] || 'Untitled'}</b><span className="hand">{e.body.slice(0, 160) || 'Not written yet'}</span><small>{relDay(e.day)}</small></Link></li>)}</ul> : <Empty small art="letter" title="Dear diary" action={<Btn className="sm" onClick={() => void newEntry(go)}>Write something</Btn>} />}</Card>
}
function Notebooks() {
  const p = useProfile(), to = ['/agenda/today', '/blueprint/vision', '/memoir/journal']
  return <Card color="milk" art="book" title="Notebooks"><div className="books3">{p.notebooks.map((n, i) => <Link key={i} to={to[i]} style={tint(n.color)}><Pixel name={(['calendar', 'eye', 'letter'] as Art[])[i]} size={22} /><b>{n.name}</b></Link>)}</div></Card>
}
