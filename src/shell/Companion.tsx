/** Optional, small and quiet. It says one thing at a time, never takes the keyboard, and never blocks anything. */
import { X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { saveProfile, useProfile } from '@/auth/session'
import { cheers, petName, pets } from '@/config/companion'
import { withNew } from '@/config/widgets'
import { twistFor } from '@/config/quests'
import { db, peek, useLoad, useRows, userId } from '@/data/db'
import { useOverdue, useTasks } from '@/data/tasks'
import type { Profile, Table } from '@/data/types'
import { ideas, pick, speak, type Act, type Line, type Said, type Scene } from '@/lib/companion'
import { diff, today } from '@/lib/dates'
import { deadlines } from '@/lib/events'
import { isScheduled } from '@/lib/habits'
import { Buddy } from '@/ui/Buddy'
import { Btn, IconBtn } from '@/ui/kit'
import { local } from '@/ui/store'
import { toast } from '@/ui/toast'
import { MoodFace, moodWords } from '@/ui/MoodFace'
import { twistOpened, usePose, useWins, win } from './companion-state'
import { actions, idle, timer } from './timer'
const needs: Table[] = ['habits', 'habit_logs', 'habit_pauses', 'goals', 'milestones', 'wellbeing_days', 'rituals', 'quests', 'daily_priorities', 'tasks', 'task_series', 'projects']
/** Places for thinking, resting or reading, where it only answers. */
const hushed = ['/memoir/journal', '/memoir/letters', '/agenda/bad-day', '/agenda/reset', '/blueprint/audit', '/premium']
const twist = (d: string) => { const t = twistFor(userId(), diff(d, '2027-01-01') + 100_000); return { text: t.t, id: `twist:${t.id}:${d}` } }
const twistKey = () => `tle:u:${userId()}:twist`, saidKey = () => `tle:u:${userId()}:said`
export function Companion() { const p = useProfile(); useWins(); return p.companion && p.buddy?.away !== today() ? <Here key={p.id} /> : null }

/** Everything it may talk about. From rituals it only takes whether today's reset was opened, never the answers. */
function useScene(): Scene {
  const p = useProfile(), day = today(), tasks = useTasks(day, day), late = useOverdue(day), all = useRows('tasks'), projects = useRows('projects'), goals = useRows('goals'), milestones = useRows('milestones'), habits = useRows('habits'), logs = useRows('habit_logs'), pauses = useRows('habit_pauses'), pri = useRows('daily_priorities'), quests = useRows('quests'), told = twistOpened.use()
  const mood = useRows('wellbeing_days').find((x) => x.day === day)?.mood ?? null, reset = useRows('rituals').some((r) => r.ritual === 'bad-day' && r.day === day)
  return { now: new Date(), day, name: p.preferred_name.split(' ')[0], seed: diff(day, '2027-01-01') + new Date().getHours(), tasks, late, goals, milestones, mood, reset, minutes: p.focus_minutes,
    first: pri.filter((x) => x.day === day).sort((a, b) => a.slot - b.slot).flatMap((x) => all.filter((t) => t.id === x.task_id)), deadlines: useMemo(() => deadlines(all, projects, goals, day), [all, projects, goals, day]),
    habitsLeft: habits.filter((h) => h.status === 'active' && isScheduled(h, pauses.filter((x) => x.habit_id === h.id), day) && !logs.some((l) => l.habit_id === h.id && l.day === day)).length,
    twist: told === day || local.get(twistKey(), '') === day || quests.some((x) => x.suggestion === twist(day).id) }
}
function Here() {
  const p = useProfile(), at = useLocation().pathname, go = useNavigate(), scene = useScene(), pose = usePose(), w = win.use(), { loading, error } = useLoad(needs), b = p.buddy ?? {}, off = b.off ?? [], name = p.companion_name || `Your ${petName(p.companion).toLowerCase()}`
  const [say, setSay] = useState<{ line: Line; asked?: boolean } | null>(null), [turn, setTurn] = useState(0), held = useRef(false), talked = useRef(0), root = useRef<HTMLDivElement>(null)
  const now = useRef({ scene, off, quiet: !!b.quiet, at, say }); useEffect(() => { now.current = { scene, off, quiet: !!b.quiet, at, say } })
  // Unprompted: a moment after arriving somewhere, then once a minute it looks again. The rules decide whether there is anything worth saying.
  useEffect(() => {
    if (loading || error) return
    const look = () => {
      const s = now.current; if (s.quiet || s.say || document.hidden || timer.get()?.endsAt || s.at === '/agenda/focus' || hushed.some((x) => s.at.startsWith(x)) || document.querySelector('dialog[open], .pop') || document.activeElement?.matches('input, textarea, select, [contenteditable=true]')) return
      const said = local.get<Said>(saidKey(), { day: '', ids: [], at: 0 }), line = speak({ ...s.scene, now: new Date() }, said, s.off); if (!line) return
      local.set(saidKey(), { day: s.scene.day, ids: [...(said.day === s.scene.day ? said.ids : []), line.id], at: Date.now() }); setSay({ line })
    }
    const t = setTimeout(look, 1400), i = setInterval(look, 60_000); return () => { clearTimeout(t); clearInterval(i) }
  }, [at, loading, error])
  useEffect(() => { setSay(null) }, [at])
  // Something was finished. It always hops; it only speaks now and then when things come quickly.
  useEffect(() => {
    if (!w || now.current.quiet || now.current.off.includes('cheer') || now.current.say?.asked || now.current.at === '/agenda/focus') return
    const big = w.kind === 'goal' || w.kind === 'milestone' || w.kind === 'day'; if (!big && w.at - talked.current < 12_000) return
    talked.current = w.at; setSay({ line: { id: `cheer:${w.at}`, topic: 'cheer', text: pick(cheers[w.kind].lines, w.at / 1000), acts: [] } })
  }, [w])
  // It leaves by itself unless you opened it, are pointing at it, or are using it.
  useEffect(() => { if (!say || say.asked) return; let left = say.line.acts.length || say.line.mood ? 20 : 5; const i = setInterval(() => { if (!held.current && !root.current?.querySelector('.buddy-say:focus-within') && --left <= 0) setSay(null) }, 1000); return () => clearInterval(i) }, [say])
  useEffect(() => { if (!say) return; const f = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) setSay(null) }; addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [say])
  useEffect(() => { if (!p.companion_breaks) return; const i = setInterval(() => { if (!document.hidden && !timer.get()?.endsAt && !now.current.say) setSay({ line: { id: 'stretch', topic: 'clear', text: 'Stretch break? Only if you fancy it.', acts: [] } }) }, 50 * 60_000); return () => clearInterval(i) }, [p.companion_breaks])
  const list = ideas(scene).filter((l) => l.topic === 'clear' || !off.includes(l.topic)), idea = (n: number): Line => list.length ? list[n % list.length] : { id: 'clear', topic: 'clear', text: 'Nothing from me. I am just keeping you company.', acts: [] }
  const answer = (text: string, acts: Act[] = []) => setSay({ asked: true, line: { id: 'answer', topic: 'clear', text, acts } })
  const act = (a: Act) => {
    if ('to' in a) { setSay(null); void go(a.to) } else if ('focus' in a) {
      const t = timer.get(); if (!t || (!t.endsAt && t.left === t.planned)) actions.start(idle('focus', p, { task: a.focus, round: t?.round ?? 0 })); setSay(null); void go('/agenda/focus')
    } else { const d = today(); local.set(twistKey(), d); twistOpened.set(d); answer(twist(d).text, withNew(p.widgets).some((x) => (x.id === 'twist' || x.id === 'shortcuts') && x.on) && at !== '/home' ? [{ label: 'See it on Home', to: '/home' }] : []) }
  }
  const mood = async (n: number) => { try { await db.upsert('wellbeing_days', { day: today(), mood: n }, ['day']); if (n <= 2 && !off.includes('reset') && !scene.reset) answer('Thank you for telling me. Would something slow help?', [{ label: 'Start reset', to: '/agenda/bad-day' }]); else answer(n <= 2 ? 'Thank you for telling me. Be easy on yourself.' : n === 3 ? 'Okay is a perfectly good day.' : 'I like hearing that.') } catch { /* toast offers retry */ } }
  const hide = () => { setSay(null); void saveProfile(p, { buddy: { ...b, away: today() } }).then(() => toast({ text: `${name} is resting until tomorrow.`, action: { label: 'Undo', run: () => { const x = peek('profiles')[0]; void db.update('profiles', p.id, { buddy: { ...(x?.buddy as object), away: '' } } as never).catch(() => {}) } } })).catch(() => {}) }
  if (at === '/agenda/focus') return null // it is sitting in the café instead
  return <div className="companion" ref={root}><button type="button" className="buddy-btn" aria-label={`Talk to ${p.companion_name || 'your companion'}`} aria-expanded={!!say?.asked} onClick={() => { if (say?.asked) setSay(null); else { setTurn(0); setSay({ asked: true, line: say?.line.acts.length || say?.line.mood ? say.line : idea(0) }) } }}><Buddy pet={p.companion} wear={b.wear} pose={pose} /></button>
    {say && <section className="buddy-say" aria-label={`${name} says`} onPointerEnter={() => { held.current = true }} onPointerLeave={() => { held.current = false }}><IconBtn className="sm" label="Close" onClick={() => { held.current = false; setSay(null) }}><X size={14} /></IconBtn><p role="status">{say.line.text}</p>
      {say.line.mood && <div className="moods" role="group" aria-label="Mood">{moodWords.map((f, i) => <button type="button" key={f} aria-label={f} title={f} onClick={() => void mood(i + 1)}><MoodFace n={i + 1} size={30} /></button>)}</div>}
      {say.line.acts.length > 0 && <div className="row wrap">{say.line.acts.map((a, i) => <Btn key={a.label} className="sm" kind={i ? 'plain' : 'main'} onClick={() => act(a)}>{a.label}</Btn>)}</div>}
      {say.asked && <footer>{list.length > 1 && <button type="button" className="link" onClick={() => { const n = turn + 1; setTurn(n); setSay({ asked: true, line: idea(n) }) }}>Something else</button>}<Link to="/personalize?tab=companion">Dress up</Link><button type="button" className="link" onClick={hide}>Hide for today</button></footer>}</section>}</div>
}
/** Offered on Home once someone has started using the planner: something finished or written, or a few tasks in. It only counts records; it does not read them. */
export const readyForCompany = (p: Profile) => !!p.id && !p.companion && !p.buddy?.asked && (peek('tasks').length >= 3 || peek('tasks').some((t) => t.status === 'done') || peek('habit_logs').length > 0 || peek('journal_entries').length > 0)
/** Either answer puts it away for good. */
export function Adopt() {
  const p = useProfile(); if (!p.id || p.companion || p.buddy?.asked) return null
  const save = (companion: string) => void saveProfile(p, { companion, buddy: { ...p.buddy, asked: true } }).catch(() => {})
  return <section className="adopt" aria-labelledby="adopt-h"><div><h2 id="adopt-h">Would you like some company?</h2><p>A small companion that knows what is next and cheers when it is done. Free, and easy to put away.</p></div><div className="adopt-pets">{pets.map(([k, n]) => <button type="button" key={k} aria-label={`Choose the ${n.toLowerCase()}`} title={n} onClick={() => save(k)}><Buddy pet={k} /></button>)}</div><button type="button" className="link" onClick={() => save('')}>No thanks</button></section>
}
