/** Decides what the companion could say, from planner records already on the device. Plain rules and pure functions: no AI, no outside service.
 *  It reads tasks, goals, milestones, habits, the mood face and whether today's twist is open. It never reads journal entries, letters or notes. */
import { hellos, type Topic } from '@/config/companion'
import type { Goal, Row, Task } from '@/data/types'
import { diff, fmtTime, lowDay, relDay, toMin, type Day } from './dates'
import type { Deadline } from './events'
export type Act = { label: string } & ({ to: string } | { focus: string | null } | { twist: true })
export interface Line { id: string; topic: Topic | 'clear'; text: string; acts: Act[]; mood?: boolean; /** Worth saying even shortly after something else. */ now?: boolean }
export interface Scene { now: Date; day: Day; name: string; seed: number; tasks: Task[]; first: Task[]; late: Task[]; deadlines: Deadline[]; goals: Goal[]; milestones: Row<'milestones'>[]; habitsLeft: number; mood: number | null; reset: boolean; twist: boolean; minutes: number }
export const pick = <T,>(list: T[], n: number) => list[((Math.floor(n) % list.length) + list.length) % list.length]
export const partOf = (h: number) => (h < 5 || h >= 23 ? 'night' : h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening') as keyof typeof hellos
const short = (s: string) => (s.length > 60 ? `${s.slice(0, 57).trimEnd()}…` : s), q = (s: string) => `“${short(s)}”`, today: Act = { label: 'View tasks', to: '/agenda/today' }, focus = (id: string | null): Act => ({ label: 'Start focus session', focus: id })
const min = (d: Date) => d.getHours() * 60 + d.getMinutes(), count = (n: number) => ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'][n] ?? String(n)
const open = (s: Scene) => s.tasks.filter((t) => t.status !== 'done')
/** The most useful thing to do next: your own top three, then the clock, then importance. */
export function nextUp(s: Scene): Task | undefined {
  const mine = s.first.find((t) => t.status !== 'done'); if (mine) return mine
  return [...open(s)].sort((a, b) => b.priority - a.priority || (a.due_time ?? '99').localeCompare(b.due_time ?? '99') || a.sort - b.sort)[0]
}
/** Everything worth saying right now, most useful first. Never empty. */
export function ideas(s: Scene): Line[] {
  const out: Line[] = [], at = min(s.now), low = s.mood != null && s.mood <= 2, next = nextUp(s)
  const soon = open(s).filter((t) => t.due_time && toMin(t.due_time) >= at && toMin(t.due_time) - at <= 45).sort((a, b) => a.due_time!.localeCompare(b.due_time!))[0]
  if (soon) out.push({ id: `soon:${soon.id}`, topic: 'next', text: `${q(soon.title)} is at ${fmtTime(soon.due_time!)}.`, acts: [today], now: true })
  if (low && !s.reset) out.push({ id: 'reset', topic: 'reset', text: pick(['A heavy day? There is a small, slow reset if you want it. Skip any part.', 'Today can be smaller. Shall we do the gentle version?'], s.seed), acts: [{ label: 'Start reset', to: '/agenda/bad-day' }], now: true })
  const due = s.deadlines.find((d) => d.id !== next?.id && d.id !== soon?.id && diff(d.day, s.day) <= 2)
  if (due && !low) out.push({ id: `due:${due.id}`, topic: 'next', text: `${q(due.title)} is due ${lowDay(relDay(due.day))}.`, acts: [{ label: due.what === 'Task' ? 'View tasks' : due.what === 'Goal' ? 'View goal' : 'View project', to: due.to }] })
  if (next && next.id !== soon?.id) out.push({ id: `next:${next.id}`, topic: 'next', text: low ? `If you only do one thing, ${q(next.title)} would be plenty.` : s.first.includes(next) ? `${q(next.title)} is on your top three. ${s.minutes} quiet minutes would make a start.` : pick([`How about ${q(next.title)} next?`, `${q(next.title)} looks like a good next one.`], s.seed), acts: [focus(next.id), today] })
  if (!next && !low) {
    const goal = s.goals.find((g) => g.status === 'active' && g.kind === 'goal' && s.milestones.some((m) => m.goal_id === g.id && !m.done)), step = goal && s.milestones.filter((m) => m.goal_id === goal.id && !m.done).sort((a, b) => a.sort - b.sort)[0]
    if (goal && step) out.push({ id: `step:${step.id}`, topic: 'next', text: `Nothing is pressing. A step towards ${q(goal.title)} could be ${q(step.title)}.`, acts: [focus(null), { label: 'View goals', to: '/blueprint/goals' }] })
  }
  if (s.late.length && !low) { const t = s.late[s.late.length - 1]; out.push({ id: `late:${t.id}`, topic: 'next', text: `${q(t.title)} is still here from ${lowDay(relDay(t.due_date!))}. Move it, do it, or let it go.`, acts: [today] }) }
  if (s.mood == null && at >= 10 * 60) out.push({ id: 'mood', topic: 'mood', text: 'How are you, really?', acts: [], mood: true })
  if (!s.twist) out.push({ id: 'twist', topic: 'twist', text: pick(['Today has a small surprise in it.', 'Your Plot Twist is waiting. Shall we look?'], s.seed), acts: [{ label: 'Reveal Plot Twist', twist: true }] })
  if (s.habitsLeft && !low && at >= 17 * 60) out.push({ id: 'habits', topic: 'next', text: `${s.habitsLeft === 1 ? 'One habit is' : `${count(s.habitsLeft)} habits are`} still open, if you feel like it.`, acts: [{ label: 'View habits', to: '/agenda/habits' }] })
  if (!out.length) out.push({ id: 'clear', topic: 'clear', text: pick(['Nothing needs you right now. Enjoy that.', 'All quiet. I like it here.'], s.seed), acts: [focus(null)] })
  return out
}
/** Once for each part of the day: hello, how the day looks, and one thing to press. */
export function hello(s: Scene): Line {
  const part = partOf(s.now.getHours()), n = open(s).length, done = s.tasks.length - n, late = part === 'evening' || part === 'night'
  const look = part === 'night' ? 'The list will keep until morning.' : s.mood != null && s.mood <= 2 ? 'No rush today.' : late && done ? `You finished ${done === 1 ? 'one thing' : `${count(done).toLowerCase()} things`} today.` : n ? `${count(n)} ${n === 1 ? 'thing' : 'things'} on the list today.` : s.tasks.length ? 'Everything for today is done.' : 'Nothing planned yet, which is also a plan.'
  const top = ideas(s).find((i) => i.topic !== 'mood' && i.topic !== 'clear'), acts = part === 'night' ? [] : !n && !s.twist ? ideas(s).find((i) => i.id === 'twist')!.acts : (top?.acts ?? [])
  return { id: `hello:${part}`, topic: 'hello', text: `${pick(hellos[part], s.seed).replace('{n}', s.name || 'you')} ${look}`, acts }
}
export interface Said { day: Day; ids: string[]; at: number }
/** How quiet it is: this many minutes between unprompted remarks, and this many in a day. Something about to start, or a rough day, may still be mentioned once. */
export const GAP = 45, MOST = 3
/** The next unprompted remark, or nothing. Each one is said at most once a day. */
export function speak(s: Scene, said: Said, off: string[]): Line | undefined {
  const old = said.day === s.day ? said : { ids: [] as string[], at: 0 }, since = (+s.now - old.at) / 60_000, fresh = (l: Line) => l.topic !== 'clear' && !off.includes(l.topic) && !old.ids.includes(l.id)
  const h = hello(s), list = ideas(s).filter(fresh), urgent = list.find((l) => l.now); if (urgent && since >= 3) return urgent
  return since < GAP || old.ids.length >= MOST ? undefined : fresh(h) ? h : list[0]
}
